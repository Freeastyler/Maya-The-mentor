export type Stage =
  | 'LANDING'
  | 'DISCOVERY'
  | 'CV_REVIEW'
  | 'CV_OPTIMIZATION'
  | 'SKILLS_GAP'
  | 'INTERVIEW_ARENA'
  | 'APPLICATION_MISSION'
  | 'OFFER_ACHIEVEMENT'
  | 'CAREER_GROWTH';

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export interface CVReviewResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  missingSections: string[];
  opportunities: string[];
}

export interface OptimizedBullet {
  id: string;
  original: string;
  optimized: string;
  points: string;
  applied: boolean;
}

export interface RadarDataPoint {
  subject: string;
  current: number;
  required: number;
}

export interface SkillsMatchResult {
  overallMatch: number;
  radarData: RadarDataPoint[];
  missingSkills: string[];
  recommendations: {
    skill: string;
    action: string;
    timeframe: string;
  }[];
}

export interface InterviewQnA {
  question: string;
  answer: string;
}

export interface InterviewEvaluation {
  overallPerformance: number;
  scores: {
    confidence: number;
    communication: number;
    professionalism: number;
    technical: number;
  };
  feedback: string;
}

export interface ApplicationMission {
  id: string;
  company: string;
  role: string;
  salary?: string;
  status: 'Applied' | 'Reviewed' | 'Shortlisted' | 'Interview' | 'Offer';
  progress: number; // 0 to 100
  notes: string;
  missionLocked: boolean;
}

export interface CareerGrowthNode {
  id: string;
  level: string;
  title: string;
  description: string;
  status: 'completed' | 'active' | 'locked';
  advice: string;
}
