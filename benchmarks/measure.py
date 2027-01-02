import csv, os, sys, tempfile, subprocess, time, textwrap
from pathlib import Path
root = Path(__file__).resolve().parents[1]
ml = root / 'ML_EDUOS_COP'
sys.path.insert(0,str(ml))

if 'fixtures' in sys.argv:
    from matplotlib.figure import Figure
    from matplotlib import rcParams
    rcParams['pdf.use14corefonts'] = False
    for n,profile in enumerate(list(csv.DictReader(open(ml/'skills_career_dataset.csv')))[:5]):
        lines = ['Alex Example | '+profile['job_role'], 'alex@example.org | New Delhi', '', 'Skills', profile['skills'], '', 'Experience']
        for title in ['Engineering Intern, Example Labs', 'Volunteer Developer, Community Tools']:
            lines += [title,'Built automated reports and dashboards to track weekly activity for the team.',
                      'Tested changes, documented releases and reviewed pull requests using Git.',
                      'Worked with designers and engineers to resolve user feedback.', '']
        lines += ['Projects']
        for title in ['Learning platform', 'Inventory tracker', 'Analytics dashboard']:
            lines += [title,'Designed a searchable application with role-based access and input validation.',
                      'Created tests for data imports and documented the setup process.',
                      'Tools: '+profile['skills'], '']
        lines += ['Education','Bachelor of Technology in Computer Engineering, 2026', 'Certifications','Cloud fundamentals and database design']
        base=Path(sys.argv[2])/str(n)
        base.with_suffix('.txt').write_text('\n'.join(lines))
        subprocess.run(['textutil','-convert','docx',str(base)+'.txt'],check=True)
        fig=Figure(figsize=(8.5,11))
        fig.text(.07,.95,'\n'.join(lines),va='top',fontsize=10)
        fig.savefig(str(base)+'.pdf')
    sys.exit()

import numpy as np
from inference import forest,vectorizer,index,lookup,key,similarities
from app import app
from unittest.mock import patch
rows=list(csv.DictReader(open(ml/'skills_career_dataset.csv')))
with (ml/'career_profiles.csv').open() as stream:
    test=[r for r in csv.DictReader(stream) if r['split']=='test']
pred=forest.predict(vectorizer.transform([r['skills'] for r in test]))
print('Synthetic top-1 correct:',sum(p==r['job_role'] for p,r in zip(pred,test)), '/',len(test))
def measure(label,func):
    times=[]
    for i in range(1050):
        start=time.perf_counter_ns()
        func(i%len(rows))
        if i>=50: times.append((time.perf_counter_ns()-start)/1e6)
    print(label,'median/p95 ms',np.percentile(times,[50,95]))
skills=[r['skills'].split(', ') for r in rows]
known=[set(map(key,s)) for s in skills]
queries=[np.array([index.reconstruct(lookup[k]) for k in sorted(s) if k in lookup]) for s in known]
queries=[q for q in queries if len(q)]
print('Query sizes',sorted(set(len(q) for q in queries)))
measure('FAISS',lambda i:index.search(queries[i%len(queries)],index.ntotal))
measure('similarities',lambda i:similarities(known[i]))
client=app.test_client()
with patch.dict(app.before_request_funcs,{None:[]}):
    def recommend(i):
        res=client.post('/recommend-skills',json=dict(skills=skills[i],target_role=rows[i]['job_role']))
        assert res.status_code==200
    measure('Flask recommendations',recommend)
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([os.getenv('FIXTURE_PYTHON', sys.executable),__file__,'fixtures',tmp],check=True)
    subprocess.run(['node',str(root/'benchmarks/parse.cjs'),tmp],check=True)
