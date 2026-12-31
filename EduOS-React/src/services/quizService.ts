import type { QuizQuestion, QuizResponseItem, QuizResult } from '../types/models';
import { api, accountHeaders } from './api';

export const quizService = {
  async generateQuiz(role: string): Promise<QuizQuestion[]> {
    const res = await fetch(`${api}/quiz/${encodeURIComponent(role)}`, {headers:accountHeaders(),signal:AbortSignal.timeout(20000)});
    if (!res.ok) throw new Error('Quiz unavailable.');
    const questions = await res.json();
    if (!Array.isArray(questions) || !questions.length) throw new Error('No questions available.');
    return questions;
  },
  async submitQuiz(payload: {role: string; responses: QuizResponseItem[]}): Promise<QuizResult> {
    const res = await fetch(`${api}/quiz/submit`, {
      method: 'POST', signal: AbortSignal.timeout(20000),
      headers: {'Content-Type':'application/json', ...accountHeaders()},
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Could not submit quiz.');
    return res.json();
  }
};
