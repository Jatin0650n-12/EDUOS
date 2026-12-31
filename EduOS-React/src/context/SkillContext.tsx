import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  ForecastResult,
  GapAnalysisResult,
  RecommendSkillsResponse,
} from '../types/models';

interface SkillContextValue {
  forecastResult: ForecastResult | null;
  setForecastResult: (data: ForecastResult | null) => void;
  recommendedSkillsData: RecommendSkillsResponse | null;
  setRecommendedSkillsData: (data: RecommendSkillsResponse | null) => void;
  gapResult: GapAnalysisResult | null;
  setGapResult: (data: GapAnalysisResult | null) => void;
  predictedRole: string;
  setPredictedRole: (role: string) => void;
}

const SkillContext = createContext<SkillContextValue | undefined>(undefined);

export function SkillProvider({ children }: { children: ReactNode }) {
  const [forecastResult, setForecastResult] = useState<ForecastResult | null>(null);
  const [recommendedSkillsData, setRecommendedSkillsData] = useState<RecommendSkillsResponse | null>(null);
  const [gapResult, setGapResult] = useState<GapAnalysisResult | null>(null);
  const [predictedRole, setPredictedRole] = useState('');

  return (
    <SkillContext.Provider
      value={{
        forecastResult,
        setForecastResult,
        recommendedSkillsData,
        setRecommendedSkillsData,
        gapResult,
        setGapResult,
        predictedRole,
        setPredictedRole,
      }}
    >
      {children}
    </SkillContext.Provider>
  );
}

export function useSkill(): SkillContextValue {
  const ctx = useContext(SkillContext);
  if (!ctx) {
    throw new Error('useSkill must be used within SkillProvider');
  }
  return ctx;
}
