import { sampleRoles } from '../services/samples';
import { extractSkills, roleSkills } from '../services/resumeSkills';
import './Samples.css';
import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadService } from '../services/uploadService';
import { skillService } from '../services/skillService';
import { useSkill } from '../context/SkillContext';
import type { UploadedFile } from '../types/models';
import styles from './Dashboard.module.css';

import catalog from '../services/roles.json';
const TARGET_ROLES = Object.keys(catalog).sort();

const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function humanFileSize(bytes: number): string {
  const i = bytes === 0 ? 0 : Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${['B', 'KB', 'MB', 'GB'][i]}`;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { recommendedSkillsData, setForecastResult, setRecommendedSkillsData, setGapResult, setPredictedRole } =
    useSkill();

  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileSizeText, setFileSizeText] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [selectedRole, setSelectedRole] = useState(() => recommendedSkillsData?.resume?.role || '');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState('');
  const active = recommendedSkillsData?.resume;
  const samples = files.length ? sampleRoles.map((item, index) => {
    const file = files[index % files.length];
    return { ...item, id: file.gridFsId, name: file.originalName };
  }) : [];
  const textExtracted = active?.text || '';
  const skillsExtracted = active?.skills || [];

  const loadFiles = async () => {
    try {
      const res = await uploadService.fetchFiles();
      setUsername(res.username);
      setFiles(res.data || []);
    } catch (err) {
      setError('Private files unavailable. Please sign in again.');
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const onFileSelected = (e: ChangeEvent<HTMLInputElement>) => {
    setError('');
    setSuccess(false);
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only PDF and DOCX files are allowed.');
      setSelectedFile(null);
      return;
    }
    const maxBytes = 10 * 1024 * 1024; // 10 MB
    if (file.size > maxBytes) {
      setError('File is too large. Max 10 MB allowed.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setFileName(file.name);
    setFileSizeText(humanFileSize(file.size));
  };

  const handleUpload = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!selectedFile) {
      setError('No file selected');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');
    try {
      await uploadService.uploadFile(selectedFile, (pct) => setProgress(pct));
      setSuccess(true);
      setSelectedFile(null);
      setFileName('');
      await loadFiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const extractFile = async (id: string, role = '') => {
    if (busy) return;
    setBusy(role || id);
    setError('');
    try {
      const name = files.find(f => f.gridFsId === id)?.originalName || 'Resume';
      const text = (await uploadService.extractSkills(id)).text;
      const skills = extractSkills(text || '');
      if (!skills.length) throw new Error('No recognized skills. Use a text-based PDF or DOCX.');
      const [rec, prediction] = await Promise.allSettled([
        skillService.recommend(skills, role), skillService.predict(skills)
      ]);
      setPredictedRole(prediction.status === 'fulfilled' ? prediction.value.predicted_role : '');
      const suggestions = rec.status === 'fulfilled' ? rec.value.recommended_skills || [] : [];
      const known = new Set(roleSkills(skills).map(s => s.toLowerCase()));
      setRecommendedSkillsData({ success:true, prediction: prediction.status === 'fulfilled' ? prediction.value : undefined, resume: {name, text, skills, role},
        recommended_skills: roleSkills(suggestions).filter(s => !known.has(s.toLowerCase())) });
      navigate('/recommend-result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze resume.');
    } finally { setBusy(''); }
  };

  const analyzeGap = async () => {
    if (!selectedRole) return;
    try {
      const res = await skillService.skillGapAnalysis(skillsExtracted, selectedRole);
      setGapResult(res);
      navigate('/gap-result');
    } catch (err) {
      setError('Skill gap analysis is unavailable. Please retry.');
    }
  };

  const forecastCareer = async () => {
    if (!selectedRole) {
      alert('Please select a target role first!');
      return;
    }

    if (skillsExtracted.length === 0) {
      alert('Please extract skills first!');
      return;
    }

    const text = textExtracted.toLowerCase();

    // Estimate EXPERIENCE
    const expRegex = /(\d+(?:\.\d+)?)\s*(\+)?\s*(year|years|yr|yrs)/g;
    const expMatches = [...text.matchAll(expRegex)];
    const experienceYears =
      expMatches.length > 0 ? Math.max(...expMatches.map((m) => Number(m[1]))) : 0;

    // Estimate PROJECT COUNT
    const projectCount =
      (text.match(/\bproject\b/g) || []).length +
      (text.match(/developed/g) || []).length +
      (text.match(/built/g) || []).length;
    const projectsDone = Math.min(projectCount, 10);

    // Estimate CERTIFICATIONS
    const certCount =
      (text.match(/\bcertification\b/g) || []).length +
      (text.match(/certified/g) || []).length +
      (text.match(/course/g) || []).length +
      (text.match(/training/g) || []).length;
    const certifications = Math.min(certCount, 5);

    // Compute learning rate
    const learningRate = skillsExtracted.length / (experienceYears + 1);

    try {
      const res = await skillService.forecast(
        skillsExtracted,
        selectedRole,
        experienceYears,
        projectsDone,
        certifications,
        learningRate
      );
      setForecastResult(res);
      navigate('/forecast-result');
    } catch (err) {
      console.error(err);
      alert('❌ Forecast request failed. Please try again later.');
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <header className={styles.heading}>
          <h1>My Resumes</h1>
          {username && <span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>Private to {username}</span>}
        </header>
        <section className={styles.panel}>
          <form onSubmit={handleUpload} className={styles.uploadForm}>
            <label className={styles.picker}>
              <input type="file" aria-label="Choose resume" disabled={uploading} onChange={onFileSelected} accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>
              <span><b>{fileName || 'Choose a resume'}</b><small>{fileName ? fileSizeText : 'PDF or DOCX · Up to 10 MB'}</small></span>
            </label>
            <button className={styles.button} disabled={!selectedFile || uploading}>{uploading ? progress + '%' : 'Upload'}</button>
          </form>
          {error && <p role="alert" className={styles.error}>{error}</p>}
          {success && <p role="status" className={styles.success}>Upload successful</p>}
          {files.map(file => <div className={styles.row} key={file.gridFsId}>
            <span className={styles.type}>{file.originalName.split('.').pop()?.toUpperCase()}</span>
            <span className={styles.name}><b>{file.originalName}</b><small>{humanFileSize(file.size)}</small></span>
            <button className={styles.button} disabled={!!busy} onClick={() => extractFile(file.gridFsId)}>
              {busy === file.gridFsId ? 'Analyzing…' : 'Analyze skills →'}
            </button>
          </div>)}
        </section>
      {active && !busy && <section className={styles.insights}>
        <h2>Career insights</h2>
        <p>{active.name} · {active.skills.length} skills found</p>
                  <div className={styles.gapSection}>
                    <select aria-label="Target role"
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className={styles.roleDropdown}
                    >
                      <option value="" disabled>
                        Select Role
                      </option>
                      {TARGET_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className={`${styles.button} ${styles.analyzeBtn}`}
                      onClick={analyzeGap}
                      disabled={!selectedRole}
                    >
                      Analyze skill gap
                    </button>


                  <button
                    type="button"
                    className={`${styles.button} ${styles.forecastBtn}`}
                    disabled={!selectedRole} onClick={forecastCareer}
                  >
                    Forecast growth
                  </button>
        </div>
      </section>}
      <section className="edu-samples">
        <h2>Explore career paths</h2>
        <p>{files.length ? 'Choose a role to analyze your resume and see which skills to build.' : 'Upload a resume to try the analyzer with your own file.'}</p>
        <div className="sample-grid">
          {samples.map(sample => <article key={sample.role}>
            <h3>{sample.role}</h3>
            <strong>{sample.name}</strong>
            <p>{sample.text}</p>
            <button disabled={!!busy} onClick={() => extractFile(sample.id, sample.role)}>
              {busy === sample.role ? 'Analyzing…' : 'Analyze Resume'}
            </button>
          </article>)}
        </div>
      </section>
      </div>
    </main>
  );
}
