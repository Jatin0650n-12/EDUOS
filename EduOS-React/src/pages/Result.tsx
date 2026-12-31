import { quizSession } from '../services/quizSession';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { makePlan } from '../services/localRoadmap';
import type { QuizResult } from '../types/models';
import styles from './Result.module.css';

export default function Result() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const [result] = useState<Partial<QuizResult>>(() => {
    try {
      return JSON.parse(quizSession.getItem('quizResult') || '{}') as Partial<QuizResult>;
    } catch {
      return {};
    }
  });

  if (!result.role) return <main className={styles.resultContainer}><a href="/roles">Start a quiz to see your results</a></main>;

  const generateRoadmap = () => {
    const role = result.role || quizSession.getItem('quizRole');
    if (!role || ![result.weakSkills, result.mediumSkills, result.strongSkills].some(list => list?.length)) {
      setError('Complete a quiz first so we can personalize your roadmap.');
      return;
    }
    try {
      const roadmap = makePlan(result, role);
      quizSession.setItem('eduosPlan', JSON.stringify({role, roadmap}));
      navigate('/roadmap');
    } catch {
      setError('Could not save your plan. Check browser storage and retry.');
    }
  };

  return (
    <div className={styles.resultContainer}>
      <h2>Quiz Result</h2>

      <p>Accuracy : {(result.accuracy ?? 0) * 100} %</p>

      <p>Average Response Time : {Number(result.avgResponseTime ?? 0).toFixed(2)} sec</p>

      <h3>Strong Skills</h3>
      <ul className={styles.list}>
        {(result.strongSkills || []).map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      {!!result.mediumSkills?.length && <><h3>Skills to practice</h3><ul className={styles.list}>{result.mediumSkills.map(skill => <li key={skill}>{skill}</li>)}</ul></>}
      <h3>Weak Skills</h3>
      <ul className={styles.list}>
        {(result.weakSkills || []).map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      <button type="button" className={styles.button} onClick={generateRoadmap}>
        Generate Personalized Roadmap
      </button>
      {error && <p role="alert">{error} <a href="/roles">Start a quiz</a></p>}
    </div>
  );
}
