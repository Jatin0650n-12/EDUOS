"""Build synthetic profiles from the role catalog, keeping original CSV intact."""
import csv
import itertools
import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "career_profiles.csv"


def generate():
    rng = random.Random(42)
    catalog = json.loads((ROOT / "career_skills.json").read_text())
    roles = {role: sorted(set(info["required_skills"])) for role, info in catalog.items()}
    vocabulary = sorted(set().union(*roles.values()))
    seen = set()
    for role, skills in roles.items():
        # Assign whole core skill combinations before adding distractors.
        pools = {"train": [], "test": []}
        for size in range(2, len(skills) + 1):
            groups = list(itertools.combinations(skills, size))
            rng.shuffle(groups)
            cut = round(len(groups) * .2)
            pools["test"].extend(groups[:cut])
            pools["train"].extend(groups[cut:])
        others = [s for s in vocabulary if s not in skills]
        related = [r for r in roles if r != role and set(roles[r]).intersection(skills)]
        for split, count in (("train", 80), ("test", 20)):
            produced = 0
            for attempt in range(5000):
                core = rng.choice(pools[split])
                extra = rng.sample(others, rng.randint(1, 3))
                if related and rng.random() < .65:
                    adjacent = [s for s in roles[rng.choice(related)] if s not in skills]
                    if adjacent:
                        extra[0] = rng.choice(adjacent)
                profile = tuple(sorted(set(core).union(extra)))
                signature = tuple(s.lower() for s in profile)
                if signature in seen:
                    continue
                seen.add(signature)
                yield role, ", ".join(profile), split, "synthetic"
                produced += 1
                if produced == count:
                    break
            else:
                raise RuntimeError(f"Insufficient unique profiles for {role}")


if __name__ == "__main__":
    rows = list(generate())
    with DATA.open("w", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(["job_role", "skills", "split", "source"])
        writer.writerows(rows)
    print(len(rows), "synthetic profiles")
