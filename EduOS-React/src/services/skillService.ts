import type {
  ForecastResult,
  GapAnalysisResult,
  PredictCareerResponse,
  RecommendSkillsResponse,
} from '../types/models';

import { roleSkills } from './resumeSkills';
import { ml as ML_API, accountHeaders } from './api';

export const skillService = {
  async recommend(skills: string[], target_role?:string): Promise<RecommendSkillsResponse> {
    const res = await fetch(`${ML_API}/recommend-skills`, {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { ...accountHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills, target_role }),
    });
    if (!res.ok) {
      throw new Error('Failed to recommend skills');
    }
    return res.json();
  },

  async predict(skills: string[]): Promise<PredictCareerResponse> {
    const res = await fetch(`${ML_API}/predict-career`, {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { ...accountHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills }),
    });
    if (!res.ok) {
      throw new Error('Failed to predict career');
    }
    return res.json();
  },

  async skillGapAnalysis(skills: string[], targetRole: string): Promise<GapAnalysisResult> {
    const res = await fetch(`${ML_API}/api/skills/gap`, {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { ...accountHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills: roleSkills(skills), target_role: targetRole }),
    });
    if (!res.ok) {
      throw new Error('Failed to analyze skill gap');
    }
    return res.json();
  },

  async forecast(
    skills: string[],
    targetRole: string,
    exp: number,
    projects: number,
    certs: number,
    learningRate: number
  ): Promise<ForecastResult> {
    const res = await fetch(`${ML_API}/forecast-growth`, {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { ...accountHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skills: roleSkills(skills, 'growth'),
        target_role: targetRole,
        experience_years: exp,
        projects_done: projects,
        certifications: certs,
        learning_rate: learningRate,
      }),
    });
    if (!res.ok) {
      throw new Error('Forecast request failed');
    }
    return res.json();
  },
};
