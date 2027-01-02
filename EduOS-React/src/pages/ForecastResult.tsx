import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSkill } from '../context/SkillContext';
import styles from './ForecastResult.module.css';

function formatNumber(value: number | undefined, minFrac: number, maxFrac: number): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '0';
  return value.toLocaleString(undefined, {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  });
}

export default function ForecastResult() {
  const { forecastResult: data } = useSkill();
  const navigate = useNavigate();

  useEffect(() => {
    if (!data) {
      navigate('/dashboard');
    }
  }, [data, navigate]);

  if (!data) return null;

  return (
    <div className={styles.forecastContainer}>
      <h1>🚀 Career Forecast Report</h1>
      <h2>{data.target_role}</h2>
      <p>Estimates use synthetic training data and skill coverage.
        {data.role_encoded === false && ' This role was outside the training set, so the estimate uses an average role effect.'}
      </p>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <p>Career Readiness</p>
          <h3>{formatNumber(data.career_readiness_score, 0, 2)}%</h3>
        </div>

        <div className={styles.statCard}>
          <p>Skill Coverage</p>
          <h3>{formatNumber(data.skill_coverage_percent, 0, 2)}%</h3>
        </div>

        <div className={styles.statCard}>
          <p>Job Ready In</p>
          <h3>{formatNumber(data.job_ready_in_months, 1, 2)} Months</h3>
        </div>
      </div>

      <div className={styles.progressSection}>
        <p>Overall Readiness Level</p>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${data.career_readiness_score ?? 0}%` }}
          />
        </div>
      </div>

      <div className={styles.curveSection}>
        <h3>📈 Growth Forecast</h3>
        <div className={styles.curve}>
          {(data.forecast_curve || []).map((point, index) => (
            <span key={index}>{formatNumber(point, 0, 0)}%</span>
          ))}
        </div>
      </div>

      <div className={styles.skillsSection}>
        <h3>✅ Matching Skills</h3>
        {(data.matching_skills || []).map((skill) => (
          <span key={skill} className={`${styles.skill} ${styles.matchSkill}`}>
            {skill}
          </span>
        ))}
      </div>

      <div className={styles.skillsSection}>
        <h3>❌ Missing Skills</h3>
        {(data.missing_skills || []).map((skill) => (
          <span key={skill} className={`${styles.skill} ${styles.missSkill}`}>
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
