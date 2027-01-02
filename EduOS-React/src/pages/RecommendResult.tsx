import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSkill } from '../context/SkillContext';
import styles from './RecommendResult.module.css';

export default function RecommendResult() {
  const { recommendedSkillsData: data, predictedRole } = useSkill();
  const navigate = useNavigate();

  useEffect(() => {
    if (!data) {
      navigate('/dashboard');
    }
  }, [data, navigate]);

  if (!data) return null;

  const skills = data.recommended_skills || data.recommendedSkills || [];

  return (
    <div className={styles.recommendContainer}>
      <h1>Skills found in your resume</h1>
      <p className={styles.subtitle}>{data.resume?.name} · {data.resume?.skills.length} matches</p>
      <div className={styles.skillCard}>
        {data.resume?.skills.map(skill => <span key={skill} className={styles.skillChip}>{skill}</span>)}
      </div>
      {!predictedRole && <p role="status">No career match available. Try analyzing your resume again.</p>}
      {predictedRole && (
        <div className={styles.predictionCard}>
          <h2>Career matches</h2>
          <ol className={styles.matches}>
            {(data.prediction?.top_roles?.length ? data.prediction.top_roles : [{ role: predictedRole, confidence: null }]).map(({ role, confidence }, i) => (
              <li key={role}>
                <span className={styles.rank} aria-hidden="true">{i + 1}</span>
                <span>{role}</span>
                {confidence !== null && (
                  <>
                    <strong>{Number((confidence * 100).toFixed(1))}%</strong>
                    <span className={styles.track} aria-hidden="true">
                      <span style={{ width: `${confidence * 100}%` }} />
                    </span>
                  </>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}

      <h1>🎯 Skill Recommendations</h1>
      <p className={styles.subtitle}>{skills.length ? 'Suggested skills to learn next' : 'No suggestions available right now.'}</p>

      <div className={styles.skillCard}>
        {skills.map((skill) => (
          <span key={skill} className={styles.skillChip}>
            {skill}
          </span>
        ))}
      </div>

      <button type="button" className={styles.button} onClick={() => navigate('/dashboard')}>
        ⬅ Back to Dashboard
      </button>
    </div>
  );
}
