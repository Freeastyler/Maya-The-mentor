import { Stage } from '../types';
import { Check, Lock, ChevronRight, Compass } from 'lucide-react';
import { motion } from 'motion/react';

interface JourneyHeaderProps {
  currentStage: Stage;
  onNavigate: (stage: Stage) => void;
  unlockedStages: Stage[];
}

export default function JourneyHeader({
  currentStage,
  onNavigate,
  unlockedStages,
}: JourneyHeaderProps) {
  const stagesList: { type: Stage; label: string; number: number }[] = [
    { type: 'DISCOVERY', label: 'Career Discovery', number: 1 },
    { type: 'CV_REVIEW', label: 'CV Review', number: 2 },
    { type: 'CV_OPTIMIZATION', label: 'CV Enhancement', number: 3 },
    { type: 'SKILLS_GAP', label: 'Skills Analysis', number: 4 },
    { type: 'INTERVIEW_ARENA', label: 'Interview Arena', number: 5 },
    { type: 'APPLICATION_MISSION', label: 'Application Mission', number: 6 },
    { type: 'OFFER_ACHIEVEMENT', label: 'Offer Achievement', number: 7 },
    { type: 'CAREER_GROWTH', label: 'Career Growth', number: 8 },
  ];

  const currentIdx = stagesList.findIndex((s) => s.type === currentStage);

  return (
    <header className="sticky top-0 z-50 w-full glass-card border-b border-slate-200/80 px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 md:flex-row md:gap-6">
        {/* Brand Identity / Return to Home */}
        <div 
          onClick={() => onNavigate('LANDING')} 
          className="flex cursor-pointer items-center gap-2"
          id="brand-header"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-secondary text-white shadow-md shadow-blue-500/15">
            <Compass className="h-5 w-5 animate-spin-hover" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
              CareerPilot <span className="font-sans text-xs font-semibold uppercase tracking-wider text-primary px-1.5 py-0.5 rounded-full bg-blue-50">AI</span>
            </span>
          </div>
        </div>

        {/* Linear Roadmap Flow */}
        <div className="w-full overflow-x-auto custom-scrollbar md:w-auto flex-1 max-w-4xl py-1 px-2">
          <div className="flex min-w-[800px] items-center justify-between gap-1">
            {stagesList.map((stage, idx) => {
              const isCompleted = idx < currentIdx;
              const isActive = stage.type === currentStage;
              const isUnlocked = unlockedStages.includes(stage.type);

              return (
                <div key={stage.type} className="flex flex-1 items-center">
                  <button
                    disabled={!isUnlocked}
                    onClick={() => onNavigate(stage.type)}
                    className={`group relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                      isActive
                        ? 'text-primary bg-blue-50/80'
                        : isCompleted
                        ? 'text-emerald-600 hover:bg-emerald-50/50'
                        : isUnlocked
                        ? 'text-slate-600 hover:bg-slate-100/50 cursor-pointer'
                        : 'text-slate-400 cursor-not-allowed'
                    }`}
                    id={`stage-btn-${stage.type.toLowerCase()}`}
                  >
                    {/* Circle Indicator */}
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold border transition-all ${
                        isActive
                          ? 'border-primary bg-primary text-white shadow-sm ring-4 ring-blue-500/10 animate-pulse'
                          : isCompleted
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : isUnlocked
                          ? 'border-slate-300 bg-white text-slate-700'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3 w-3 stroke-[3]" />
                      ) : !isUnlocked ? (
                        <Lock className="h-3.5 w-3.5 text-slate-400 stroke-[2.5]" />
                      ) : (
                        stage.number
                      )}
                    </span>

                    {/* Step Name */}
                    <span className="whitespace-nowrap font-display tracking-tight">
                      {stage.label}
                    </span>

                    {/* Glow indicators underneath */}
                    {isActive && (
                      <motion.div
                        layoutId="active-stage-indicator"
                        className="absolute bottom-0 left-0 h-[2px] w-full bg-gradient-to-r from-primary to-secondary rounded-full"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </button>

                  {/* Connective Chevron spacing */}
                  {idx < stagesList.length - 1 && (
                    <ChevronRight
                      className={`mx-1 h-3 w-3 flex-shrink-0 ${
                        idx < currentIdx ? 'text-emerald-400' : 'text-slate-300'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress indicator on far right */}
        <div className="hidden items-center gap-2 lg:flex" id="global-progress">
          <div className="text-right">
            <p className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Journey Mastery</p>
            <p className="font-display font-bold text-slate-800 text-sm">{Math.round((unlockedStages.length / 8) * 100)}% Complete</p>
          </div>
          {/* Circular SVG Mini Progress indicator */}
          <div className="relative h-9 w-9">
            <svg className="h-full w-full -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="14"
                className="stroke-slate-100 fill-transparent stroke-[3]"
              />
              <circle
                cx="18"
                cy="18"
                r="14"
                className="stroke-primary fill-transparent stroke-[3]"
                strokeDasharray={`${2 * Math.PI * 14}`}
                strokeDashoffset={`${2 * Math.PI * 14 * (1 - unlockedStages.length / 8)}`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-primary font-mono">
              {unlockedStages.length}/8
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
