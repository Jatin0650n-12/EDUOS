from flask import Flask, request, jsonify
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer
import numpy as np
import json
import os

from flask_cors import CORS


app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

from pathlib import Path
from inference import key, classify, similarities, forecast, encoder
import http.client
from urllib.parse import urlsplit

@app.before_request
def require_account():
    if request.method == 'OPTIONS' or request.path in ('/', '/health'):
        return None
    header = request.headers.get('Authorization', '')
    if not header.startswith('Bearer ') or len(header) > 4096:
        return jsonify(message='Please sign in.'), 401
    default_origin = 'https://backend-eduos.onrender.com' if os.getenv('RENDER') else 'http://127.0.0.1:5010'
    auth = urlsplit(os.environ.get('EDUOS_AUTH_ORIGIN', default_origin))
    if auth.scheme != 'https' and auth.hostname != '127.0.0.1':
        return jsonify(message='Invalid account service configuration.'), 503
    client = http.client.HTTPSConnection if auth.scheme == 'https' else http.client.HTTPConnection
    conn = client(auth.hostname, auth.port, timeout=5)
    try:
        conn.request('GET', '/api/session', headers={'Authorization':header})
        result = conn.getresponse()
        if result.status == 401:
            return jsonify(message='Please sign in again.'), 401
        if result.status != 200 or json.loads(result.read()).get('signedIn') is not True:
            return jsonify(message='Account verification unavailable.'), 503
    except (OSError, ValueError, http.client.HTTPException):
        return jsonify(message='Account verification unavailable.'), 503
    finally:
        conn.close()


with Path(__file__).with_name('career_skills.json').open() as catalog:
    career_data = json.load(catalog)

# Each catalog row represents one role. Fit on skill labels, preserving C++ and C#.
def tokenize(skills):
    return [key(s) for s in skills]

vocabulary = {key(s): s for info in career_data.values() for s in info["required_skills"]}
roles = list(career_data)
vectorizer = TfidfVectorizer(analyzer=tokenize, binary=True)
profiles = vectorizer.fit_transform([career_data[r]['required_skills'] for r in roles])

def nearest(skills):
    scores = cosine_similarity(vectorizer.transform([skills]), profiles)[0]
    return [roles[i] for i in np.argsort(-scores, kind='stable') if scores[i] > 0]

students = [
    {"studentId":"S1","jobRole":"Data Scientist","quizScore":85,"responseTime":120,"resourcesUsed":["R1","R2","R3"]},
    {"studentId":"S2","jobRole":"Frontend Developer","quizScore":70,"responseTime":150,"resourcesUsed":["R4","R5"]},
    {"studentId":"S3","jobRole":"Backend Developer","quizScore":90,"responseTime":110,"resourcesUsed":["R6","R7","R8"]},
    {"studentId":"S4","jobRole":"Full Stack Developer","quizScore":65,"responseTime":180,"resourcesUsed":["R9","R10"]},
    {"studentId":"S5","jobRole":"Machine Learning Engineer","quizScore":95,"responseTime":100,"resourcesUsed":["R11","R12","R13"]},
    {"studentId":"S6","jobRole":"Data Analyst","quizScore":75,"responseTime":140,"resourcesUsed":["R14","R15"]},
    {"studentId":"S7","jobRole":"DevOps Engineer","quizScore":60,"responseTime":200,"resourcesUsed":["R16","R17"]},
    {"studentId":"S8","jobRole":"Cloud Engineer","quizScore":80,"responseTime":130,"resourcesUsed":["R18","R19","R20"]},
]

# ------------------------------
# 4. Routes
# ------------------------------

@app.get('/health')
def health():
    from inference import forest, index
    return jsonify(status='ok', roles=len(forest.classes_), vectors=index.ntotal,
                   revision=os.getenv('RENDER_GIT_COMMIT', 'local')[:12])


@app.route("/")
def home():
    return "EDUOS ML API is running 🚀"
@app.post('/recommend-skills')
def recommend_skills():
    data = request.get_json()
    skills = data.get('skills', [])
    if not skills:
        return jsonify(success=False, message='Provide skills'), 400
    known = set(tokenize(skills))
    role = data.get('target_role')
    ranked = [role] if role in career_data else nearest(skills)[:2]
    similarity = similarities(known)
    candidates = {}
    for name in ranked:
        info = career_data[name]
        for skill, weight in zip(info['required_skills'], info['importance']):
            k = key(skill)
            if k not in known:
                candidates.setdefault(k, (skill, weight))
    if not ranked:
        candidates = {k: (label, 0) for k, label in vocabulary.items() if k in similarity and k not in known}
    ordered = sorted(candidates, key=lambda k: (similarity.get(k, -1), candidates[k][1]), reverse=True)
    return jsonify(success=True, input_skills=skills,
                   method='faiss' if similarity.keys() & candidates.keys() else 'catalog',
                   recommended_skills=[candidates[k][0] for k in ordered[:8]])

@app.post('/predict-career')
def predict_career():
    skills = request.get_json().get('skills', [])
    if not skills:
        return jsonify(success=False, message='Provide skills'), 400
    matches = classify(set(tokenize(skills)), career_data)
    method = 'random_forest'
    if not matches:
        matches = [dict(role=r, confidence=None) for r in nearest(skills)[:3]]
        method = 'catalog'
    return jsonify(success=True, predicted_role=matches[0]['role'] if matches else '',
                   top_roles=matches, method=method)

def compute_score(student):
    return 0.7 * (student["quizScore"] / 100) + 0.3 * (1 - student["responseTime"] / 300)

@app.route('/recommend', methods=['POST'])
def recommend():
    data = request.json
    target_job = data['jobRole']
    target_score = 0.7 * (data['quizScore'] / 100) + 0.3 * (1 - data['responseTime'] / 300)

    role_students = [s for s in students if s["jobRole"] == target_job and s["studentId"] != data.get("studentId")]
    neighbors = []
    for s in role_students:
        similarity = 1 / (1 + abs(compute_score(s) - target_score))
        neighbors.append((s, similarity))

    neighbors.sort(key=lambda x: x[1], reverse=True)
    top_neighbors = neighbors[:3]

    recommended = {}
    for n, sim in top_neighbors:
        for r in n["resourcesUsed"]:
            if r not in data.get("resourcesUsed", []):
                recommended[r] = recommended.get(r, 0) + sim

    recommended_sorted = sorted(recommended.keys(), key=lambda x: recommended[x], reverse=True)
    return jsonify({"recommendedResources": recommended_sorted})


@app.route('/api/skills/gap', methods=['POST'])
def skill_gap_analysis():
    try:
        data = request.get_json()
        user_skills = set(tokenize(data.get("skills", [])))
        target_role = data.get("target_role")

        if not target_role or target_role not in career_data:
            return jsonify({"error": "Invalid or missing target_role"}), 400

        role_info = career_data[target_role]
        required_skills = role_info["required_skills"]
        importance = role_info["importance"]

        matched_skills = [s for s in required_skills if key(s) in user_skills]
        missing_skills = [s for s in required_skills if key(s) not in user_skills]
        readiness = round(sum(w for skill, w in zip(required_skills, importance) if key(skill) in user_skills) / sum(importance) * 100, 2)

        missing_details = []
        for i, skill in enumerate(required_skills):
            if key(skill) not in user_skills:
                missing_details.append({"skill": skill, "importance": importance[i]})

        return jsonify({
            "target_role": target_role,
            "total_skills_required": len(required_skills),
            "matched_skills_count": len(matched_skills),
            "missing_skills_count": len(missing_skills),
            "readiness_percentage": readiness,
            "matched_skills": matched_skills,
            "missing_skills": sorted(missing_details, key=lambda item: -item["importance"])
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/forecast-growth", methods=["POST"])
def forecast_growth():
    data = request.json
    skills = data.get("skills", [])
    target_role = data.get("target_role", "")
    try:
        exp = float(data.get("experience_years", 0))
        projects = int(data.get("projects_done", 0))
        certs = int(data.get("certifications", 0))
        if not np.isfinite(exp) or min(exp, projects, certs) < 0:
            raise ValueError
    except (TypeError, ValueError, OverflowError):
        return jsonify(error="Invalid profile counts"), 400

    skills = set(tokenize(skills))
    role_skills = career_data.get(target_role, {}).get("required_skills", [])
    total_skills = len(role_skills)

    if total_skills == 0:
        return jsonify({"error": "Unknown or unmapped role"}), 400

    matching_skills = [s for s in role_skills if key(s) in skills]
    missing_skills = [s for s in role_skills if key(s) not in skills]
    skill_coverage = len(matching_skills) / total_skills

    readiness, months_to_job_ready = forecast(
        target_role, len(skills), projects, certs, exp, skill_coverage)

    forecast_curve = [
        min(100, round(readiness + i * (100 - readiness) / max(1, months_to_job_ready), 2))
        for i in range(int(np.ceil(months_to_job_ready)) + 1)
    ]

    return jsonify({
        "target_role": target_role,
        "method": "linear_regression",
        "role_encoded": target_role in encoder.classes_,
        "career_readiness_score": round(readiness, 2),
        "job_ready_in_months": round(months_to_job_ready, 2),
        "skill_coverage_percent": round(skill_coverage * 100, 2),
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "forecast_curve": forecast_curve
    })


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=False)