import { useState, useEffect } from 'react';
import { Stage, CVReviewResult, OptimizedBullet, SkillsMatchResult, InterviewQnA, InterviewEvaluation, ApplicationMission } from './types';
import JourneyHeader from './components/JourneyHeader';
import LandingScreen from './components/LandingScreen';
import DiscoveryScreen from './components/DiscoveryScreen';
import CVReviewScreen from './components/CVReviewScreen';
import CVOptimizationScreen from './components/CVOptimizationScreen';
import SkillsGapScreen from './components/SkillsGapScreen';
import InterviewScreen from './components/InterviewScreen';
import ApplicationMissionScreen from './components/ApplicationMissionScreen';
import OfferAchievementScreen from './components/OfferAchievementScreen';
import CareerGrowthScreen from './components/CareerGrowthScreen';

export default function App() {
  // Global State Managers
  const [currentStage, setCurrentStage] = useState<Stage>('LANDING');
  const [unlockedStages, setUnlockedStages] = useState<Stage[]>(['LANDING', 'DISCOVERY']);
  
  // User profile
  const [username, setUsername] = useState('Maya');
  const [targetRole, setTargetRole] = useState('Senior Full Stack Engineer');

  // Multi-step file states
  const [cvText, setCvText] = useState('');
  const [reviewResult, setReviewResult] = useState<CVReviewResult | null>(null);
  const [optimizedBullets, setOptimizedBullets] = useState<OptimizedBullet[]>([]);
  const [skillsResult, setSkillsResult] = useState<SkillsMatchResult | null>(null);
  
  // Interview Arena States
  const [interviewHistory, setInterviewHistory] = useState<InterviewQnA[]>([]);
  const [interviewGrading, setInterviewGrading] = useState<InterviewEvaluation | null>(null);

  // Application campaign quests
  const [missions, setMissions] = useState<ApplicationMission[]>([
    {
      id: 'quest-1',
      company: 'Linear.app',
      role: 'Junior Software Architect',
      salary: '115,000',
      status: 'Interview',
      progress: 80,
      notes: 'Met lead technical reviewer on LinkedIn. Dynamic technical live index tuning interview scheduled.',
      missionLocked: false
    },
    {
      id: 'quest-2',
      company: 'Vercel',
      role: 'Frontend Developer',
      salary: '95,000',
      status: 'Shortlisted',
      progress: 60,
      notes: 'Code portfolio submission parsed by evaluator. Visual designs matching NextJS elements accepted.',
      missionLocked: false
    },
    {
      id: 'quest-3',
      company: 'Stripe',
      role: 'Product Engineer',
      salary: '120,500',
      status: 'Applied',
      progress: 20,
      notes: 'Hiring portal application submitted. AI Mentor customized core skills keywords align.',
      missionLocked: false
    }
  ]);

  // Synchronize hash-based routing with app active states if user reloads
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').toUpperCase() as Stage;
      const validStages: Stage[] = [
        'LANDING',
        'DISCOVERY',
        'CV_REVIEW',
        'CV_OPTIMIZATION',
        'SKILLS_GAP',
        'INTERVIEW_ARENA',
        'APPLICATION_MISSION',
        'OFFER_ACHIEVEMENT',
        'CAREER_GROWTH',
      ];
      if (validStages.includes(hash)) {
        setCurrentStage(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update URL Hash alongside state navigate
  const handleNavigate = (stage: Stage) => {
    setCurrentStage(stage);
    window.location.hash = `#/${stage.toLowerCase()}`;
  };

  // Safe method to add unlocked stages preventing duplications
  const handleUnlockStage = (stage: Stage) => {
    setUnlockedStages((prev) => {
      if (prev.includes(stage)) return prev;
      return [...prev, stage];
    });
  };

  // Render proper screen mapping based on currentStage state
  const renderStageScreen = () => {
    switch (currentStage) {
      case 'LANDING':
        return (
          <LandingScreen
            onBegin={() => handleNavigate('DISCOVERY')}
            unlockedStages={unlockedStages}
            onNavigate={handleNavigate}
          />
        );
      case 'DISCOVERY':
        return (
          <DiscoveryScreen
            username={username}
            setUsername={setUsername}
            targetRole={targetRole}
            setTargetRole={setTargetRole}
            onUnlockStage={handleUnlockStage}
            onNavigate={handleNavigate}
          />
        );
      case 'CV_REVIEW':
        return (
          <CVReviewScreen
            targetRole={targetRole}
            setTargetRole={setTargetRole}
            reviewResult={reviewResult}
            setReviewResult={setReviewResult}
            cvText={cvText}
            setCvText={setCvText}
            onUnlockStage={handleUnlockStage}
            onNavigate={handleNavigate}
          />
        );
      case 'CV_OPTIMIZATION':
        return (
          <CVOptimizationScreen
            targetRole={targetRole}
            optimizedBullets={optimizedBullets}
            setOptimizedBullets={setOptimizedBullets}
            onUnlockStage={handleUnlockStage}
            onNavigate={handleNavigate}
          />
        );
      case 'SKILLS_GAP':
        return (
          <SkillsGapScreen
            targetRole={targetRole}
            skillsResult={skillsResult}
            setSkillsResult={setSkillsResult}
            onUnlockStage={handleUnlockStage}
            onNavigate={handleNavigate}
          />
        );
      case 'INTERVIEW_ARENA':
        return (
          <InterviewScreen
            targetRole={targetRole}
            username={username}
            interviewHistory={interviewHistory}
            setInterviewHistory={setInterviewHistory}
            interviewGrading={interviewGrading}
            setInterviewGrading={setInterviewGrading}
            onUnlockStage={handleUnlockStage}
            onNavigate={handleNavigate}
          />
        );
      case 'APPLICATION_MISSION':
        return (
          <ApplicationMissionScreen
            missions={missions}
            setMissions={setMissions}
            onUnlockStage={handleUnlockStage}
            onNavigate={handleNavigate}
          />
        );
      case 'OFFER_ACHIEVEMENT':
        return (
          <OfferAchievementScreen
            onUnlockStage={handleUnlockStage}
            onNavigate={handleNavigate}
          />
        );
      case 'CAREER_GROWTH':
        return (
          <CareerGrowthScreen
            onNavigate={handleNavigate}
          />
        );
      default:
        return (
          <LandingScreen
            onBegin={() => handleNavigate('DISCOVERY')}
            unlockedStages={unlockedStages}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/20" id="career-pilot-app">
      {/* Journey Progressive Header (Skipped on landing for full aesthetic focus) */}
      {currentStage !== 'LANDING' && (
        <JourneyHeader
          currentStage={currentStage}
          onNavigate={handleNavigate}
          unlockedStages={unlockedStages}
        />
      )}

      {/* Primary responsive contents viewer */}
      <main className="flex-1 w-full">
        {renderStageScreen()}
      </main>

      {/* Footer copyright */}
      <footer className="w-full text-center py-6 border-t border-slate-100 bg-white/40 text-[10px] font-mono text-slate-400 font-semibold uppercase tracking-widest leading-none">
        CareerPilot AI © 2026 • Guided AI Career Vectors Navigation
      </footer>
    </div>
  );
}
