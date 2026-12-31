import { quizSession } from '../services/quizSession';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizService } from '../services/quizService';
import styles from './RoleSelection.module.css';

const ROLES = [
  'Data Scientist',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Machine Learning Engineer',
  'Data Analyst',
  'DevOps Engineer',
  'Cloud Engineer',
];

export default function RoleSelection() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [error,setError] = useState('');
  const [loading, setLoading] = useState(false);

  const generateQuiz = async () => {
    if (!selectedRole) return;
    setError('');
    setLoading(true);
    try {
      const res = await quizService.generateQuiz(selectedRole);
      quizSession.reset();
      quizSession.setItem('quizQuestions', JSON.stringify(res));
      quizSession.setItem('quizRole', selectedRole);
      navigate('/quiz');
    } catch (err) {
      setError('This quiz is unavailable. Please retry or choose another role.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <h2 className={styles.heading}>Select Your Career Role</h2>

      <div className={styles.roleContainer}>
        {ROLES.map((role) => (
          <div
            key={role}
            role="button"
            tabIndex={0}
            onClick={() => setSelectedRole(role)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedRole(role);
              }
            }}
            className={`${styles.roleCard} ${selectedRole === role ? styles.selected : ''}`}
          >
            {role}
          </div>
        ))}
      </div>

      {error && <p role="alert">{error}</p>}
      <br />

      <button
        type="button"
        className={styles.button}
        onClick={generateQuiz}
        disabled={!selectedRole || loading}
      >
        {loading ? 'Generating...' : 'Generate Quiz'}
      </button>
    </div>
  );
}
