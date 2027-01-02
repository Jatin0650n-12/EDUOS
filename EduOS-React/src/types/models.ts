export interface RegisterModel {
  username: string;
  email: string;
  name: string;
  phone: string;
  password: string;
  role: 'user' | 'admin';
}

export interface LoginModel {
  username: string;
  password: string;
}

export interface LoginResponse {
  data: string;
  expiresIn?: number;
  message?: string;
}

export interface UploadedFile {
  gridFsId: string;
  originalName: string;
  size: number;
  uploadedAt?: string;
}

export interface ExtractResponse {
  text: string;
  skills: string[];
}

export interface RecommendSkillsResponse {
  prediction?: PredictCareerResponse;
  resume?: { role?: string; name: string; skills: string[]; text: string };
  success: boolean;
  recommended_skills?: string[];
  recommendedSkills?: string[];
}

export interface PredictCareerResponse {
  success: boolean;
  predicted_role: string;
  method?: 'random_forest' | 'catalog';
  top_roles?: {role: string; confidence: number | null}[];
}

export interface MissingSkillItem {
  skill: string;
  importance: number;
}

export interface GapAnalysisResult {
  target_role: string;
  total_skills_required: number;
  matched_skills_count: number;
  missing_skills_count: number;
  readiness_percentage: number;
  matched_skills: string[];
  missing_skills: MissingSkillItem[];
}

export interface ForecastResult {
  role_encoded?: boolean;
  target_role: string;
  career_readiness_score: number;
  skill_coverage_percent: number;
  job_ready_in_months: number;
  forecast_curve: number[];
  matching_skills: string[];
  missing_skills: string[];
}

export interface QuizQuestion {
  _id: string;
  question: string;
  options: string[];
}

export interface QuizResponseItem {
  questionId: string;
  selected: string;
  responseTime: number;
}

export interface QuizResult {
  role: string;
  accuracy: number;
  avgResponseTime: number;
  strongSkills: string[];
  mediumSkills: string[];
  weakSkills: string[];
}

export interface RoadmapTopic {
  topic?: string;
  description?: string;
}

export interface RoadmapTask {
  title?: string;
  details?: string;
}

export interface RoadmapWeek {
  week: number;
  focus_skill: string;
  learning_topics: Array<string | RoadmapTopic>;
  practice_task: Array<string | RoadmapTask>;
}

export interface CopilotRequest {
  question: string;
}

export interface CopilotResponse {
  answer: string;
}

export interface StudentRecommendationRequest {
  studentId: string;
  jobRole: string;
  quizScore: number;
  responseTime: number;
  resourcesUsed: string[];
}

export interface RecommendationResponse {
  recommendedResources?: string[];
}
