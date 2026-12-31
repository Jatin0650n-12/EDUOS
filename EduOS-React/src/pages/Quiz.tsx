import { quizSession } from '../services/quizSession';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizService } from '../services/quizService';
import type { QuizQuestion, QuizResponseItem } from '../types/models';
import styles from './Quiz.module.css';

export default function Quiz() {
  const navigate = useNavigate();

  const [questions] = useState<QuizQuestion[]>(() => {
    try {
      return JSON.parse(quizSession.getItem('quizQuestions') || '[]') as QuizQuestion[];
    } catch {
      return [];
    }
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error,setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const responsesRef = useRef<QuizResponseItem[]>([]);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const submitQuiz = async (finalResponses: QuizResponseItem[]) => {
    setSubmitting(true);
    try {
      const role = quizSession.getItem('quizRole') || 'Data Scientist';
      const res = await quizService.submitQuiz({
        role,
        responses: finalResponses,
      });
      quizSession.setItem('quizResult', JSON.stringify({...res, role}));
      navigate('/result');
    } catch (err) {
      responsesRef.current = finalResponses.slice(0,-1);
      setError('Could not submit. Choose your final answer again to retry.');
      setSubmitting(false);
    }
  };

  const answerQuestion = (option: string) => {
    if (submitting || !questions[currentIndex]) return;

    const endTime = Date.now();
    const responseTime = (endTime - startTimeRef.current) / 1000;

    const nextResponses: QuizResponseItem[] = [
      ...responsesRef.current,
      {
        questionId: questions[currentIndex]._id,
        selected: option,
        responseTime,
      },
    ];
    responsesRef.current = nextResponses;
    startTimeRef.current = Date.now();

    const nextIndex = currentIndex + 1;
    if (nextIndex === questions.length) {
      submitQuiz(nextResponses);
    } else {
      setCurrentIndex(nextIndex);
    }
  };

  if (!questions.length) return <main className={styles.quizContainer}><a href="/roles">Choose a role to start a quiz</a></main>;

  const currentQuestion = questions[currentIndex];

  return (
    <div className={styles.quizContainer}>
      {error && <p role="alert">{error}</p>}
      <h3>Question {currentIndex + 1}</h3>
      <p>{currentQuestion?.question}</p>

      {(currentQuestion?.options || []).map((option) => (
        <button
          key={option}
          type="button"
          className={styles.optionBtn}
          disabled={submitting}
          onClick={() => answerQuestion(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
