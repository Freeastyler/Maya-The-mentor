import { Stage } from '../types';
import { Compass, Sparkles, Trophy, Award, Briefcase, ChevronRight, Play, ArrowRight, Star, Heart, CheckCircle2, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingScreenProps {
  onBegin: () => void;
  unlockedStages: Stage[];
  onNavigate: (stage: Stage) => void;
}

export default function LandingScreen({
  onBegin,
  unlockedStages,
  onNavigate,
}: LandingScreenProps) {
  const milestoneNodes = [
    {
      type: 'DISCOVERY' as Stage,
      title: 'Career Discovery Mode',
      subtitle: 'Teach the Pilot AI your foundations',
      badge: 'Unlocked',
      icon: Compass,
      desc: 'Shed boring query forms. Interact with our context-aware Mentor to synthesize your goals.',
      accent: 'from-blue-500 to-indigo-500',
    },
    {
      type: 'CV_REVIEW' as Stage,
      title: 'CV Review Chamber',
      subtitle: 'Critical evaluation metrics',
      badge: 'Review Engine',
      icon: Sparkles,
      desc: 'Secure an objective score out of 100 on structure, sections, and professional vocabulary.',
      accent: 'from-fuchsia-500 to-purple-500',
    },
    {
      type: 'CV_OPTIMIZATION' as Stage,
      title: 'CV Enhancement Studio',
      subtitle: 'AI structural transformation',
      badge: 'Optimization',
      icon: Trophy,
      desc: 'Rewrite static paragraphs in real-time to active metrics-focused highlights + achievements.',
      accent: 'from-violet-500 to-purple-600',
    },
    {
      type: 'SKILLS_GAP' as Stage,
      title: 'Skills Gap Radar',
      subtitle: 'Interactive learning guide',
      badge: 'AI Mapping',
      icon: Award,
      desc: 'Analyze target requirements. Plot vectors on our dynamic SVG radar map with direct roadmap actions.',
      accent: 'from-cyan-500 to-blue-500',
    },
    {
      type: 'INTERVIEW_ARENA' as Stage,
      title: 'AI Interview Arena',
      subtitle: 'Virtual simulation chamber',
      badge: 'Live Interview',
      icon: ShieldCheck,
      desc: 'Simulate high-stakes rooms. Get graded on confidence, communication, and technical depth.',
      accent: 'from-amber-500 to-red-500',
    },
    {
      type: 'APPLICATION_MISSION' as Stage,
      title: 'Application Quests',
      subtitle: 'Your CRM campaign dashboard',
      badge: 'Track & Solve',
      icon: Briefcase,
      desc: 'Model recruitment pipelines as active campaigns. Update statuses dynamically with milestones.',
      accent: 'from-emerald-500 to-teal-500',
    },
    {
      type: 'OFFER_ACHIEVEMENT' as Stage,
      title: 'Offer Celebration Payoff',
      subtitle: 'The ultimate emotional payoff',
      badge: 'Success Lock',
      icon: Star,
      desc: 'Unlock final summaries, historical improvement logs, and interactive confetti payouts.',
      accent: 'from-yellow-400 to-amber-500',
    },
    {
      type: 'CAREER_GROWTH' as Stage,
      title: 'Career Growth Ladder',
      subtitle: 'Lifelong Companion Track',
      badge: 'Next Chapter',
      icon: Heart,
      desc: 'Propel your trajectory from new entry to senior executive with targeted corporate blueprints.',
      accent: 'from-rose-500 to-pink-500',
    },
  ];

  return (
    <div className="relative min-h-[calc(100vh-70px)] pb-24 overflow-hidden bg-slate-50/50" id="landing-container">
      {/* Absolute Ambient Background Gradients */}
      <div className="absolute top-0 left-1/2 -z-10 h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-100/40 via-purple-100/30 to-cyan-100/30 blur-3xl" />
      
      {/* Decorative Grid Mesh */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35" />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:pt-24 text-center">
        {/* Floating AI Status Indicator Pill */}
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mb-6 inline-flex items-center gap-1.5 rounded-full border border-blue-200/60 bg-white/80 px-4 py-1.5 shadow-sm shadow-blue-500/5 backdrop-blur-md"
        >
          <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span className="font-display text-xs font-semibold tracking-wide text-indigo-900 uppercase">
            CareerPilot Engine Connected
          </span>
        </motion.div>

        {/* Display Typography Header */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl max-w-4xl mx-auto leading-[1.1] sm:leading-[1.05]"
          id="hero-header-text"
        >
          Your Career Deserves <br className="sm:hidden" />
          <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            More Than Luck
          </span>
        </motion.h1>

        {/* High Clarity Subheading */}
        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-600 font-sans leading-relaxed"
          id="hero-subline-text"
        >
          Use AI to transform your CV, master interviews, identify learning pathways, and confidently navigate your route to high-paying employment. 
        </motion.p>

        {/* Primary CTA Frame */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <button
            onClick={onBegin}
            className="group relative flex w-full sm:w-auto cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-primary to-secondary px-8 py-4 font-display font-medium text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 active:translate-y-0"
            id="begin-journey-btn"
          >
            <Play className="h-4 w-4 fill-current stroke-[2.5]" />
            <span>Begin My Journey</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>

        {/* Floating Badges Visual Track */}
        <div className="relative mx-auto mt-14 max-w-lg select-none">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <motion.div 
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 p-3 shadow-md shadow-slate-200/20"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div className="text-left leading-none">
                <p className="font-mono text-[9px] font-bold text-slate-400">CV SCORE</p>
                <p className="font-display font-bold text-slate-800 text-xs">+18 Points</p>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 p-3 shadow-md shadow-slate-200/20"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-500">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </span>
              <div className="text-left leading-none">
                <p className="font-mono text-[9px] font-bold text-slate-400">AI MENTOR</p>
                <p className="font-display font-bold text-slate-800 text-xs">Aura Confirmed</p>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200/80 p-3 shadow-md shadow-slate-200/20"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600">
                <Trophy className="h-5 w-5" />
              </span>
              <div className="text-left leading-none">
                <p className="font-mono text-[9px] font-bold text-slate-400">ROLE COMPLIANCE</p>
                <p className="font-display font-bold text-slate-800 text-xs">94% Match</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Game Milestones Road Map Visual */}
      <section className="mx-auto max-w-5xl px-4 mt-24">
        <div className="text-center mb-12">
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">Your Custom Road Ahead</h2>
          <p className="text-slate-500 font-sans text-sm mt-1">Click any unlocked milestone card to teleport straight into the chamber</p>
        </div>

        {/* Adventure Milestones Grid Layout */}
        <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" id="roadmap-milestones-grid">
          {milestoneNodes.map((node, idx) => {
            const isUnlocked = unlockedStages.includes(node.type);
            const NodeIcon = node.icon;

            return (
              <motion.div
                key={node.type}
                whileHover={isUnlocked ? { y: -6, scale: 1.02 } : {}}
                className={`relative group flex flex-col justify-between rounded-3xl border p-6 transition-all duration-300 outline-none ${
                  isUnlocked
                    ? 'bg-white border-slate-100 hover:border-blue-400/50 shadow-md shadow-slate-100 hover:shadow-xl hover:shadow-blue-500/5 cursor-pointer'
                    : 'bg-slate-50/70 border-slate-200/40 opacity-70 cursor-not-allowed'
                }`}
                onClick={() => {
                  if (isUnlocked) onNavigate(node.type);
                }}
              >
                <div>
                  {/* Top Header Card */}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr ${node.accent} text-white shadow-sm`}>
                      <NodeIcon className="h-5 w-5" />
                    </div>
                    <span className={`font-mono text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full ${
                      isUnlocked
                        ? 'bg-blue-50 text-primary border border-blue-100/80'
                        : 'bg-slate-200 text-slate-500'
                    }`}>
                      {isUnlocked ? `Milestone ${idx+1}` : 'Locked'}
                    </span>
                  </div>

                  {/* Body Info */}
                  <h3 className={`font-display font-bold text-sm tracking-tight ${
                    isUnlocked ? 'text-slate-900 group-hover:text-primary' : 'text-slate-500'
                  }`}>
                    {node.title}
                  </h3>
                  <p className="font-sans text-[11px] text-slate-400 font-medium leading-normal mt-0.5">{node.subtitle}</p>
                  
                  <p className="font-sans text-xs text-slate-500 leading-relaxed mt-3">
                    {node.desc}
                  </p>
                </div>

                {/* Footer interactive button indicator */}
                <div className="mt-5 border-t border-slate-100/80 pt-3 flex items-center justify-end">
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary group-hover:underline">
                      <span>Enter chamber</span>
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                      <span>Prerequisites missing</span>
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
