"""Train and evaluate the role classifier on the fixed synthetic split."""
import csv
import json
import joblib
import sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import classification_report, top_k_accuracy_score
from sklearn.pipeline import make_pipeline
from create_dataset import ROOT, DATA


def train():
    with DATA.open() as stream:
        rows = list(csv.DictReader(stream))
    catalog = json.loads((ROOT / "career_skills.json").read_text())
    seen, groups = set(), {}
    for row in rows:
        role, split = row["job_role"], row["split"]
        skills = frozenset(row["skills"].split(", "))
        core = skills.intersection(catalog[role]["required_skills"])
        if skills in seen or groups.setdefault((role, core), split) != split:
            raise ValueError("Duplicate profile or shared core across splits")
        seen.add(skills)
    def partition(split):
        subset = [r for r in rows if r["split"] == split]
        x, y = zip(*[(r["skills"], r["job_role"]) for r in subset])
        if set(y) != set(catalog):
            raise ValueError("Missing roles")
        return x, y
    x, y = partition("train")
    xt, yt = partition("test")
    # Each comma-separated skill is one feature, including C++, C# and multiword skills.
    model = make_pipeline(TfidfVectorizer(token_pattern=r"[^,\s][^,]*", binary=True),
                          RandomForestClassifier(n_estimators=80, random_state=42, min_samples_leaf=2))
    model.fit(x, y)
    probs = model.predict_proba(xt)
    report = classification_report(yt, model.classes_[probs.argmax(axis=1)], output_dict=True, zero_division=0)
    summary = dict(source="synthetic catalog profiles", sklearn=sklearn.__version__,
                   train=len(y), test=len(yt), roles=len(model.classes_), top1=report["accuracy"],
                   top3=float(top_k_accuracy_score(yt, probs, k=3, labels=model.classes_)),
                   macro_f1=report["macro avg"]["f1-score"])
    print(summary)
    (ROOT / "career_evaluation.json").write_text(json.dumps(dict(summary=summary, report=report), indent=2)+"\n")
    joblib.dump(model, ROOT / "career_pipeline.joblib", compress=3)


if __name__ == "__main__":
    train()
