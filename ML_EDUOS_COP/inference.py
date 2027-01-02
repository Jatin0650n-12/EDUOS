"""Load trusted, project-local artifacts once per Flask worker."""
from pathlib import Path
import json
import re

import faiss
import joblib
import numpy as np

ROOT = Path(__file__).resolve().parent
pipeline = joblib.load(ROOT / "career_pipeline.joblib")
vectorizer, forest = pipeline.steps[0][1], pipeline.steps[1][1]
regression = joblib.load(ROOT / "career_forecast_model.pkl")
# Validate positional input order once before using plain arrays without pandas.
columns = ['skills_count', 'projects_done', 'certifications', 'experience_years',
           'learning_rate', 'target_role_encoded']
if list(regression.feature_names_in_) != columns:
    raise ValueError("Unexpected forecast feature order")
del regression.feature_names_in_
encoder = joblib.load(ROOT / "career_role_encoder.pkl")
index = faiss.read_index(str(ROOT / "skill_index.faiss"))
labels = json.loads((ROOT / "skill_ids.json").read_text())
if index.ntotal != len(labels) or forest.n_features_in_ != len(vectorizer.vocabulary_):
    raise ValueError("Mismatched EduOS model artifacts")


def key(name):
    value = re.sub(r'[.\s-]+', '', name.lower())
    return {'expressjs':'express','reactjs':'react','restapis':'restapi',
            'restfulapis':'restapi','restfulapi':'restapi','naturallanguageprocessing':'nlp',
            'html5':'html','css3':'css','js':'javascript','ml':'machinelearning',
            'sklearn':'scikitlearn','golang':'go','tf':'tensorflow'}.get(value, value)


lookup = {key(label): i for i, label in enumerate(labels)}


def similarities(known):
    # IndexFlatIP stores the original normalized MiniLM vectors.
    queries = [index.reconstruct(lookup[k]) for k in sorted(known) if k in lookup]
    if not queries:
        return {}
    scores, ids = index.search(np.asarray(queries, dtype='float32'), index.ntotal)
    result = {}
    for score, i in zip(scores.flat, ids.flat):
        name = key(labels[i])
        result[name] = max(result.get(name, -1), float(score))
    return result


def classify(known, catalog):
    canonical = {key(s): s for role in catalog.values() for s in role['required_skills']}
    features = vectorizer.transform([', '.join(canonical[k] for k in sorted(known) if k in canonical)])
    if not features.nnz:
        return []
    probabilities = forest.predict_proba(features)[0]
    return [dict(role=str(role), confidence=round(float(p), 4))
            for role, p in sorted(zip(forest.classes_, probabilities), key=lambda pair: -pair[1])
            if p > 0 and role in catalog and known.intersection(map(key, catalog[role]['required_skills']))][:3]


def forecast(role, count, projects, certs, exp, coverage):
    # Average role effect for roles absent from the training data.
    code = encoder.transform([role])[0] if role in encoder.classes_ else (len(encoder.classes_) - 1) / 2
    values = [count, projects, certs, exp, count / (exp + 1), code]
    score = float(np.clip(regression.predict([values])[0], 0, 100))
    months = max(1, min(12 * (1 - score / 100), 1 + 11 * (1 - coverage)))
    return score, months
