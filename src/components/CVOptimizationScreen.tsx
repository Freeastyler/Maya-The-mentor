import React, { useState } from 'react';
import { Stage, OptimizedBullet } from '../types';
import { Trophy, ChevronRight, Edit2, Sparkles, RefreshCw, Layers, CheckCircle2, ListFilter, ArrowLeftRight, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CVOptimizationProps {
  onUnlockStage: (stage: Stage) => void;
  onNavigate: (stage: Stage) => void;
  targetRole: string;
  optimizedBullets: OptimizedBullet[];
  setOptimizedBullets: React.Dispatch<React.SetStateAction<OptimizedBullet[]>>;
}

export default function CVOptimizationScreen({
  onUnlockStage,
  onNavigate,
  targetRole,
  optimizedBullets,
  setOptimizedBullets,
}: CVOptimizationProps) {
  const [activeOriginal, setActiveOriginal] = useState('');
  const [activeOptimized, setActiveOptimized] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [pointsGained, setPointsGained] = useState(0);
  const [hasChanged, setHasChanged] = useState(false);

  // Predefined list of standard passive resume bullets a user would possess
  const mockPassiveBullets = [
    { text: 'Responsible for looking after database queries and resolving server issues.' },
    { text: 'Helped styling the web panel and worked under front-end designs.' },
    { text: 'Wrote tests for some components to make sure they work fine.' },
    { text: 'Set up local servers and computers for employees.' },
    { text: 'Solved bugs and assisted with team coordination.' }
  ];

  const handleSelectPreloaded = (text: string) => {
    setActiveOriginal(text);
    setActiveOptimized('');
  };

  const processEnhancement = async () => {
    if (!activeOriginal.trim() || isProcessing) return;

    setIsProcessing(true);
    setActiveOptimized('');

    try {
      const response = await fetch('/api/gemini/cv-optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: activeOriginal,
          targetRole: targetRole || 'Full Stack Engineer',
        }),
      });

      if (!response.ok) throw new Error('CV optimizing failed');
      const data = await response.json();

      setActiveOptimized(data.optimized);
      setHasChanged(true);
    } catch (err) {
      console.error(err);
      // Offline fallback simulations
      setTimeout(() => {
        const fallbacks: { [key: string]: string } = {
          'Responsible for looking after database queries and resolving server issues.':
            'Overhauled SQL index architectures and scaled database schemas, yielding a 42% decrease in latency and streamlining query execution for 10K+ concurrent users.',
          'Helped styling the web panel and worked under front-end designs.':
            'Architected client-facing UI panels with Tailwind CSS, accelerating front-end page load-rates by 35% and improving responsive engagement indexes.',
          'Wrote tests for some components to make sure they work fine.':
            'Designed comprehensive Jest integrations covering front-end modules, scaling test coverage limits by 55% and reducing regression bugs in production.',
          'Set up local servers and computers for employees.':
            'Administered internal server virtualizations and infrastructure provisioning, scaling network reliability metrics by 98% and trimming overhead setups.',
          'Solved bugs and assisted with team coordination.':
            'Led debugging triage pipelines across cross-functional operations, clearing 85+ systemic bugs and accelerating product shipping milestones.'
        };

        const result = fallbacks[activeOriginal] || `Engineered and automated responsive ${targetRole || 'industry'} development methodologies, expanding operational load capacity guidelines by 28% across critical frameworks.`;
        setActiveOptimized(result);
        setHasChanged(true);
        setIsProcessing(false);
      }, 1200);
      return;
    } finally {
      setIsProcessing(false);
    }
  };

  const applyOptimizedBullet = () => {
    if (!activeOriginal || !activeOptimized) return;

    const newBullet: OptimizedBullet = {
      id: Math.random().toString(36).substr(2, 9),
      original: activeOriginal,
      optimized: activeOptimized,
      points: '+18 Points',
      applied: true,
    };

    setOptimizedBullets((prev) => [newBullet, ...prev]);
    setPointsGained((p) => p + 18);
    setActiveOriginal('');
    setActiveOptimized('');
    
    // Unlock next milestone stage
    onUnlockStage('SKILLS_GAP');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8" id="cv-optimization-studio">
      {/* Page Header */}
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-500 to-purple-600 text-white shadow-md shadow-violet-500/10">
            <Trophy className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">CV Enhancement Studio</h1>
            <p className="font-sans text-xs text-slate-500 font-medium font-sans">Translate weak responsibilities text into high-impact, quantified professional milestones</p>
          </div>
        </div>

        {/* Global Level Score indicator */}
        <AnimatePresence>
          {pointsGained > 0 && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="flex items-center gap-2 rounded-2xl bg-emerald-500 text-white px-4 py-2 shadow-md shadow-emerald-500/20"
              id="gained-score-badge"
            >
              <Sparkles className="h-4 w-4 animate-spin-slow" />
              <div className="leading-none text-left">
                <span className="font-mono text-[9px] font-bold text-emerald-100 uppercase">QUALITY BOOSTED</span>
                <p className="font-display font-black text-sm">+{pointsGained} XP Points</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main split dashboard frame */}
      <div className="grid gap-6 md:grid-cols-5">
        {/* Preloaded passive lists selection bar */}
        <div className="md:col-span-2 flex flex-col gap-4">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <ListFilter className="h-4 w-4 text-violet-600" />
                <h4 className="font-display font-bold text-slate-800 text-sm">Target Weak Elements</h4>
              </div>
              <p className="font-sans text-xs text-slate-500 mb-4">Click on a weak, passive bullet point to load it for AI enhancement:</p>
              
              <div className="space-y-2" id="weak-bullets-list">
                {mockPassiveBullets.map((b, bIdx) => {
                  const isCur = activeOriginal === b.text;
                  const isEnhanced = optimizedBullets.some((o) => o.original === b.text);

                  return (
                    <button
                      key={bIdx}
                      disabled={isEnhanced}
                      onClick={() => handleSelectPreloaded(b.text)}
                      className={`text-left w-full text-xs font-sans rounded-xl p-3 border transition-all ${
                        isEnhanced
                          ? 'border-emerald-100 bg-emerald-50/20 text-slate-400 cursor-not-allowed line-through'
                          : isCur
                          ? 'border-violet-500 bg-violet-50/40 text-violet-950 font-medium font-sans shadow-inner'
                          : 'border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200/80 hover:bg-slate-100/30'
                      }`}
                    >
                      {b.text}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom input node bar */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <span className="font-mono text-[9px] font-bold text-slate-400 uppercase block mb-1.5">Or write custom bullet point</span>
              <textarea
                value={activeOriginal}
                onChange={(e) => setActiveOriginal(e.target.value)}
                placeholder="Type any standard description here (e.g. 'Helped the team doing spreadsheets and databases')"
                className="w-full text-xs font-mono rounded-xl border border-slate-200 bg-slate-50/50 p-3 h-16 focus:outline-none focus:border-violet-500 focus:bg-white text-slate-700 resize-none leading-relaxed"
                id="custom-passive-bullet-input"
              />

              <button
                disabled={!activeOriginal.trim() || isProcessing}
                onClick={processEnhancement}
                className="group w-full flex items-center justify-center cursor-pointer gap-2 rounded-xl bg-slate-900 py-3 mt-3 font-display text-xs font-bold text-white shadow-md hover:bg-slate-800 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                id="improve-with-metrics"
              >
                <span>Improve with Metrics</span>
                <Sparkles className="h-4.5 w-4.5 text-violet-300 animate-pulse" />
              </button>
            </div>
          </div>
        </div>

        {/* Right side split review pane */}
        <div className="md:col-span-3 flex flex-col">
          <div className="rounded-3xl border border-slate-105 bg-white shadow-sm shadow-slate-100 overflow-hidden flex-1 flex flex-col justify-between min-h-[380px]">
            {/* Header elements panel */}
            <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <span className="font-mono text-[9px] font-bold text-violet-700 bg-violet-50 border border-violet-100 uppercase px-2.5 py-0.5 rounded-full tracking-wide">
                Transformation Studio
              </span>
              <span className="text-[11px] font-medium text-slate-400 font-sans">Compare sentences</span>
            </div>

            {/* Core body split comparison window */}
            <div className="flex-1 p-6 flex flex-col justify-center">
              {activeOriginal || activeOptimized || isProcessing ? (
                <div className="space-y-6">
                  {/* From original block */}
                  {activeOriginal && (
                    <div className="rounded-xl border border-dashed border-slate-200 p-4 bg-slate-50/30">
                      <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Passives / Under-valued sentence:</span>
                      <p className="font-sans text-xs text-slate-500 leading-relaxed font-sans">{activeOriginal}</p>
                    </div>
                  )}

                  <div className="flex justify-center" id="connective-split-arrows">
                    <ArrowLeftRight className="h-5 w-5 text-slate-300 transform rotate-90 md:rotate-0" />
                  </div>

                  {/* To optimized block */}
                  {isProcessing ? (
                    <div className="flex flex-col items-center justify-center py-6">
                      <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-violet-100 text-violet-600 mb-3 animate-bounce">
                        <Sparkles className="h-5 w-5 animate-spin" />
                      </div>
                      <p className="font-display font-semibold text-xs text-violet-700 animate-pulse">Running AI metric injector...</p>
                    </div>
                  ) : activeOptimized ? (
                    <motion.div
                      initial={{ scale: 0.98, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="rounded-xl border border-violet-100/80 p-4 bg-violet-50/40 relative overflow-hidden"
                      id="enhanced-bullet-result"
                    >
                      {/* Glistening accent lines */}
                      <div className="absolute top-0 right-0 h-16 w-16 -mr-4 -mt-4 rounded-full bg-violet-500/5 blur-md" />
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] font-bold text-violet-600 uppercase tracking-wide block">Quantified Action Accomplishment:</span>
                        <span className="font-mono text-[9px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100/80 uppercase px-2.5 py-0.5 rounded-full">
                          +18 XP pts
                        </span>
                      </div>
                      <p className="font-sans text-xs text-slate-800 font-medium leading-relaxed font-sans">{activeOptimized}</p>
                    </motion.div>
                  ) : (
                    <div className="text-center py-12 text-slate-300 font-sans text-xs">
                      Click Improve with Metrics above to view the enhanced sentence
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-16 flex flex-col items-center justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 mb-3 border border-slate-100">
                    <Layers className="h-6 w-6 stroke-[1.5]" />
                  </div>
                  <h4 className="font-display font-extrabold text-sm text-slate-500">Enhanced comparison viewer</h4>
                  <p className="font-sans text-xs text-slate-400 max-w-xs mt-1">Select one of our weak targeted suggestions or write custom text to boot up optimization.</p>
                </div>
              )}
            </div>

            {/* Applies optimizations */}
            <div className="bg-slate-50/80 px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 font-medium font-sans">Apply to lock in quality score increments</span>
              <button
                disabled={!activeOptimized}
                onClick={applyOptimizedBullet}
                className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 font-display text-xs font-bold text-white shadow-md shadow-violet-600/10 hover:bg-violet-700 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
                id="apply-optimized-btn"
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
                <span>Apply & Save enhancement</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Applied optimized results catalog */}
      {optimizedBullets.length > 0 && (
        <div className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 animate-fade-in" id="optimized-history">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
            <Trophy className="h-5 w-5 text-emerald-500" />
            <h3 className="font-display text-sm font-bold tracking-tight text-slate-800">Your High-Impact Achievements Saved</h3>
          </div>

          <div className="space-y-3">
            {optimizedBullets.map((bullet, index) => (
              <div key={bullet.id} className="flex flex-col md:flex-row md:items-start justify-between gap-3 p-3 rounded-xl hover:bg-slate-50/50 transition-colors">
                <div className="flex-1">
                  <span className="font-mono text-[9px] font-bold text-slate-400 block mb-0.5">ORIGINAL:</span>
                  <p className="font-sans text-xs text-slate-500 line-through mb-2 font-sans">{bullet.original}</p>
                  <span className="font-mono text-[9px] font-bold text-emerald-600 block mb-0.5">ENHANCED VERSION:</span>
                  <p className="font-sans text-xs text-slate-800 font-medium leading-relaxed font-sans">{bullet.optimized}</p>
                </div>
                <div className="flex flex-row md:flex-col items-center justify-between md:items-end gap-2 shrink-0 border-l border-slate-100 pl-3">
                  <span className="font-mono text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100 uppercase px-2 py-0.5 rounded">
                    {bullet.points}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 font-sans">Active in profile</span>
                </div>
              </div>
            ))}
          </div>

          {/* Connect to skills gaps */}
          <div className="mt-8 border-t border-slate-100/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-5 rounded-2xl">
            <div>
              <h4 className="font-display font-extrabold text-sm text-slate-800">Perfect! Your CV is Optimized</h4>
              <p className="font-sans text-xs text-slate-500 mt-0.5 font-sans">We've locked your newly optimized bullet achievements in. Next step: Identify your Skills Gap.</p>
            </div>
            <button
              onClick={() => onNavigate('SKILLS_GAP')}
              className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-display text-xs font-bold text-white shadow-md shadow-blue-500/10 hover:bg-blue-600 transition-all hover:-translate-y-0.5 active:translate-y-0"
              id="continue-to-skils-gap-btn"
            >
              <span>Verify Skills Gap Router</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
