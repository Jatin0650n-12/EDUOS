import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSkill } from '../context/SkillContext';
import styles from './GapResult.module.css';

function titleCase(str: string): string {
  return str.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default function GapResult() {
  const { gapResult: data } = useSkill();
  const navigate = useNavigate();

  useEffect(() => {
    if (!data) {
      navigate('/dashboard');
    }
  }, [data, navigate]);

  if (!data) return null;

  return (
    <div className={styles.gapContainer}>
      <h1>📊 Skill Gap Analysis</h1>
      <h2>{data.target_role}</h2>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <p>Total Skills Required</p>
          <h3>{data.total_skills_required}</h3>
        </div>

        <div className={styles.summaryCard}>
          <p>Matched Skills</p>
          <h3>{data.matched_skills_count}</h3>
        </div>

        <div className={styles.summaryCard}>
          <p>Missing Skills</p>
          <h3>{data.missing_skills_count}</h3>
        </div>

        <div className={`${styles.summaryCard} ${styles.highlight}`}>
          <p>Readiness</p>
          <h3>{data.readiness_percentage}%</h3>
        </div>
      </div>

      <div className={styles.readinessSection}>
        <p>Career Readiness Level</p>
        <div className={styles.readinessBar}>
          <div
            className={styles.readinessFill}
            style={{ width: `${data.readiness_percentage ?? 0}%` }}
          />
        </div>
      </div>

      <div className={styles.skillsSection}>
        <h3>✅ Matched Skills</h3>
        {(!data.matched_skills || data.matched_skills.length === 0) && (
          <div className={styles.emptyText}>No matching skills found</div>
        )}
        {(data.matched_skills || []).map((skill) => (
          <span key={skill} className={`${styles.skill} ${styles.match}`}>
            {skill}
          </span>
        ))}
      </div>

      <div className={styles.skillsSection}>
        <h3>❌ Missing Skills (High Priority)</h3>
        {(data.missing_skills || []).map((item) => (
          <div key={item.skill} className={styles.missingCard}>
            <span className={styles.skillName}>{titleCase(item.skill)}</span>
            <span className={styles.importance}>Importance: {item.importance}/10</span>
          </div>
        ))}
      </div>

      <button type="button" className={styles.button} onClick={() => navigate('/dashboard')}>
        ⬅ Back to Dashboard
      </button>
    </div>
  );
}
