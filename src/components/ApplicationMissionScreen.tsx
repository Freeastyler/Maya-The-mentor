import React, { useState } from 'react';
import { Stage, ApplicationMission } from '../types';
import { Briefcase, Trophy, Plus, Compass, Sparkles, MapPin, DollarSign, Calendar, ChevronRight, CheckCircle2, CircleDot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ApplicationMissionsProps {
  onUnlockStage: (stage: Stage) => void;
  onNavigate: (stage: Stage) => void;
  missions: ApplicationMission[];
  setMissions: React.Dispatch<React.SetStateAction<ApplicationMission[]>>;
}

export default function ApplicationMissionScreen({
  onUnlockStage,
  onNavigate,
  missions,
  setMissions,
}: ApplicationMissionsProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newSalary, setNewSalary] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const statusPhases: ApplicationMission['status'][] = [
    'Applied',
    'Reviewed',
    'Shortlisted',
    'Interview',
    'Offer'
  ];

  const getStatusProgressValue = (status: ApplicationMission['status']): number => {
    switch (status) {
      case 'Applied': return 20;
      case 'Reviewed': return 40;
      case 'Shortlisted': return 60;
      case 'Interview': return 80;
      case 'Offer': return 100;
      default: return 0;
    }
  };

  const handleCreateQuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim()) return;

    const newQuest: ApplicationMission = {
      id: Math.random().toString(36).substr(2, 9),
      company: newCompany,
      role: newRole,
      salary: newSalary || undefined,
      status: 'Applied',
      progress: 20,
      notes: newNotes,
      missionLocked: false
    };

    setMissions((p) => [newQuest, ...p]);
    setNewCompany('');
    setNewRole('');
    setNewSalary('');
    setNewNotes('');
    setShowAddForm(false);
  };

  const updateQuestStatus = (id: string, nextStatus: ApplicationMission['status']) => {
    setMissions((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const nextProgress = getStatusProgressValue(nextStatus);
          // Unlock Offer Achievement if any application succeeds
          if (nextStatus === 'Offer') {
            onUnlockStage('OFFER_ACHIEVEMENT');
          }
          return { ...m, status: nextStatus, progress: nextProgress };
        }
        return m;
      })
    );
  };

  const hasOffer = missions.some((m) => m.status === 'Offer');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8" id="application-campaign-quests">
      {/* Page Header */}
      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/10">
            <Briefcase className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">Application Quests</h1>
            <p className="font-sans text-xs text-slate-500 font-medium font-sans">Model your career pipeline as active visual campaigns. Log applications and claim victories.</p>
          </div>
        </div>

        {/* Quest spawning trigger Button */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="cursor-pointer flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-display text-xs font-bold px-4 py-2.5 shadow-md shadow-slate-900/10 transition-all active:scale-95"
          id="toggle-add-mission-form"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Deploy New Quest</span>
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Missions board area list */}
        <div className="md:col-span-3 space-y-4" id="active-quests-list">
          {missions.map((quest) => {
            return (
              <motion.div
                key={quest.id}
                layoutId={`quest-card-${quest.id}`}
                className={`rounded-3xl border p-6 bg-white transition-all duration-300 ${
                  quest.status === 'Offer'
                    ? 'border-emerald-200 shadow-md shadow-emerald-500/5 ring-4 ring-emerald-500/5'
                    : 'border-slate-100 shadow-sm shadow-slate-100 hover:border-slate-300/60'
                }`}
              >
                {/* Quest item header details */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-50 pb-3 mb-4">
                  <div>
                    <h3 className="font-display font-extrabold text-slate-900 text-base leading-snug">
                      {quest.role}
                    </h3>
                    <p className="font-sans text-xs text-slate-400 font-semibold uppercase mt-0.5 tracking-wider">{quest.company}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    {quest.salary && (
                      <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-100 rounded-md px-2 py-0.5 inline-flex items-center">
                        <DollarSign className="h-3 w-3 text-slate-400" />
                        <span>{quest.salary} / yr</span>
                      </span>
                    )}

                    <span className={`font-mono text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      quest.status === 'Offer'
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        : quest.status === 'Interview'
                        ? 'bg-amber-50 text-amber-600 border-amber-100'
                        : 'bg-blue-50 text-primary border-blue-100'
                    }`}>
                      {quest.status} ({quest.progress}%)
                    </span>
                  </div>
                </div>

                {/* Micro description of quest */}
                {quest.notes && (
                  <p className="text-slate-500 font-sans text-xs leading-relaxed mb-4 italic p-2.5 rounded-xl bg-slate-50 border border-slate-100/50">
                    "{quest.notes}"
                  </p>
                )}

                {/* Clickable horizontal linear timeline of progress */}
                <div>
                  <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Campaign Checkpoints (Click status node to progress):</span>
                  <div className="relative flex items-center justify-between mt-4">
                    {/* Visual progressive connecting bar background */}
                    <div className="absolute left-0 right-0 h-1 bg-slate-100 -z-0" />
                    <div
                      className="absolute left-0 h-1 bg-gradient-to-r from-emerald-400 to-emerald-500 -z-0 transition-all duration-500"
                      style={{ width: `${quest.progress === 20 ? '0%' : quest.progress === 40 ? '25%' : quest.progress === 60 ? '50%' : quest.progress === 80 ? '75%' : '100%'}` }}
                    />

                    {statusPhases.map((phase) => {
                      const phaseProg = getStatusProgressValue(phase);
                      const isPast = phaseProg < quest.progress;
                      const isCurrent = phaseProg === quest.progress;
                      const isUpcoming = phaseProg > quest.progress;

                      return (
                        <button
                          key={phase}
                          onClick={() => updateQuestStatus(quest.id, phase)}
                          className={`relative z-10 flex flex-col items-center gap-1 group focus:outline-none cursor-pointer`}
                        >
                          <span className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                            isCurrent
                              ? quest.status === 'Offer'
                                ? 'border-emerald-500 bg-emerald-500 text-white shadow ring-4 ring-emerald-500/10'
                                : 'border-primary bg-primary text-white shadow ring-4 ring-blue-500/10 animate-pulse'
                              : isPast
                              ? 'border-emerald-400 bg-emerald-100 text-emerald-600'
                              : 'border-slate-200 bg-white text-slate-300 group-hover:border-slate-300'
                          }`}>
                            {isPast ? (
                              <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
                            ) : (
                              <CircleDot className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <span className={`font-display text-[10px] font-bold tracking-tight ${
                            isCurrent ? 'text-slate-800' : 'text-slate-400 group-hover:text-slate-500'
                          }`}>
                            {phase}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Form Spawner sidebar (Or interactive summary box if they secured an offer) */}
        <div className="md:col-span-1 space-y-6">
          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 space-y-4"
                id="add-quest-form-card"
              >
                <div className="border-b border-slate-100 pb-2 mb-1">
                  <h4 className="font-display font-extrabold text-slate-800 text-xs">Quest Parameters</h4>
                </div>
                <form onSubmit={handleCreateQuest} className="space-y-3 text-xs leading-none">
                  <div>
                    <label className="font-mono text-[9px] font-bold text-slate-400 uppercase block mb-1">COMPANY NAME:</label>
                    <input
                      required
                      type="text"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      placeholder="e.g. Stripe, Deloitte"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-700 font-sans"
                    />
                  </div>

                  <div>
                    <label className="font-mono text-[9px] font-bold text-slate-400 uppercase block mb-1">ROLE TITLE:</label>
                    <input
                      required
                      type="text"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      placeholder="e.g. Junior Auditor"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-700 font-sans"
                    />
                  </div>

                  <div>
                    <label className="font-mono text-[9px] font-bold text-slate-400 uppercase block mb-1">BASE SALARY ESTIMATED:</label>
                    <input
                      type="text"
                      value={newSalary}
                      onChange={(e) => setNewSalary(e.target.value)}
                      placeholder="e.g. 75,000"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-700 font-sans"
                    />
                  </div>

                  <div>
                    <label className="font-mono text-[9px] font-bold text-slate-400 uppercase block mb-1">MISSION LOGS NOTES:</label>
                    <textarea
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="e.g. Met lead technical reviewer on LinkedIn. Interviewscheduled."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 h-16 focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-700 resize-none font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center cursor-pointer gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold py-3 text-xs shadow-md shadow-emerald-500/10 mt-4 outline-none"
                  >
                    <span>Log Campaign Quest</span>
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 text-center bg-white/80 backdrop-blur-md">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
              <Trophy className="h-5 w-5" />
            </div>
            <h4 className="font-display font-bold text-slate-800 text-xs">Unlock final offer chamber</h4>
            <p className="font-sans text-[11px] text-slate-500 leading-normal mt-1.5">
              Secure an positive job offer (change any application to 'Offer' status above) to unlock the final confetti payoff victory!
            </p>
          </div>
        </div>
      </div>

      {/* Offer payoff redirect bar */}
      {hasOffer && (
        <div className="rounded-3xl border border-emerald-150 bg-gradient-to-r from-emerald-500/15 via-teal-50/10 to-blue-500/5 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
              <Trophy className="h-5 w-5 animate-pulse" />
            </div>
            <div className="text-left">
              <h4 className="font-display font-extrabold text-sm text-slate-800">VIC-TORY DECLARED! Offer Chamber is Open</h4>
              <p className="font-sans text-xs text-slate-500 mt-0.5">Let's unlock celebration, compile historical improvement maps, and claim your rewards.</p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('OFFER_ACHIEVEMENT')}
            className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-display text-xs font-bold text-white shadow-md shadow-emerald-500/15 hover:bg-emerald-600 transition-all hover:-translate-y-0.5 active:translate-y-0"
            id="claim-victory-btn"
          >
            <span>Enter Victory Celebration</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      )}
    </div>
  );
}
