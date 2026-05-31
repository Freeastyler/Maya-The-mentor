import React, { useState } from 'react';
import { Stage, CareerGrowthNode } from '../types';
import { Award, Compass, Heart, Bookmark, Bot, ListChecks, CheckCircle2, Star, Target, Users, BarChart3, ChevronRight, Briefcase } from 'lucide-react';
import { motion } from 'motion/react';

interface CareerGrowthProps {
  onNavigate: (stage: Stage) => void;
}

export default function CareerGrowthScreen({
  onNavigate,
}: CareerGrowthProps) {
  const [activeNode, setActiveNode] = useState<string>('node-1');

  const nodesList: CareerGrowthNode[] = [
    {
      id: 'node-1',
      level: 'Stage 1',
      title: 'New Employee Integration',
      description: 'The critical first 90 days of onboarding.',
      status: 'active',
      advice: 'Your top metric is integration speed. Absorb context greedily, diagram organizational hierarchies, and write documentation details as you learn. Secure early, fast, and low-risk bug fixes to build initial credit and confidence with directors.',
    },
    {
      id: 'node-2',
      level: 'Stage 2',
      title: 'High Performer Expansion',
      description: 'Maximize delivery and double your output scope.',
      status: 'completed',
      advice: 'Move from "doing tasks" to "owning systems". Automate bottlenecks, optimize core layouts, and communicate proactively before issues escalate. Back your suggestions with metrics - e.g., "saved 15 engineer hours/week by standardizing testing components".',
    },
    {
      id: 'node-3',
      level: 'Stage 3',
      title: 'Architect & Team Leader',
      description: 'Transition from individual to group leverage.',
      status: 'locked',
      advice: 'Optimize other people. Conduct peer design reviews, standardize deployment checks, and mentor junior colleagues. Start leading meetings and managing milestones, proving you can coordinate deliverables and clear blockers.',
    },
    {
      id: 'node-4',
      level: 'Stage 4',
      title: 'Engineering Manager',
      description: 'Manage budgets, dependencies, and strategy.',
      status: 'locked',
      advice: 'Align engineering execution with broader corporate product goals. Focus on optimizing team velocity, managing budgets, mapping pipelines, and managing cross-department communication. Your success is your team\'s shipping rate.',
    },
    {
      id: 'node-5',
      level: 'Stage 5',
      title: 'VP / Executive Officer',
      description: 'Orchestrate global scale and developer cultures.',
      status: 'locked',
      advice: 'Direct technological horizons, lead architectural scale overhauls, and collaborate directly with founders and investors. Focus on scaling culture, expanding budgets, and establishing long-term technical strategies.',
    }
  ];

  const currentActiveNode = nodesList.find((n) => n.id === activeNode) || nodesList[0];

  const handleSelectNode = (id: string) => {
    setActiveNode(id);
  };

  const getStepIcon = (id: string) => {
    switch (id) {
      case 'node-1': return Target;
      case 'node-2': return Star;
      case 'node-3': return Users;
      case 'node-4': return BarChart3;
      case 'node-5': return Award;
      default: return Briefcase;
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8" id="career-growth-hub">
      {/* Page Header */}
      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white shadow-md shadow-rose-500/10">
            <Heart className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">Career Growth Track</h1>
            <p className="font-sans text-xs text-slate-500 font-medium">Continue growing after employment. Climb ranks from new hire to high-performing director.</p>
          </div>
        </div>

        {/* Global indicator status */}
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-100 px-3.5 py-1.5 shadow-sm">
          <Bot className="h-4 w-4 text-rose-500 animate-pulse" />
          <span className="font-display text-xs font-bold text-slate-800">Lifelong Companion Mode Active</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-5 animate-fade-in">
        {/* Left column: climbing list of ladder milestones */}
        <div className="md:col-span-2 flex flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 h-[400px]">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-2">
              <Compass className="h-4.5 w-4.5 text-rose-500" />
              <h3 className="font-display font-bold text-slate-800 text-sm">Corporate Climbing Ladder</h3>
            </div>
            
            <div className="space-y-2.5" id="growth-ladder-list">
              {nodesList.map((node) => {
                const isSelected = activeNode === node.id;
                const StepIcon = getStepIcon(node.id);

                return (
                  <button
                    key={node.id}
                    onClick={() => handleSelectNode(node.id)}
                    className={`flex items-center gap-3 text-left w-full rounded-xl p-3 border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-rose-500 bg-rose-50/20 text-rose-950 font-medium shadow-inner'
                        : 'border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200 hover:bg-slate-100/30'
                    }`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-rose-500 border-rose-500 text-white'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}>
                      <StepIcon className="h-4 w-4" />
                    </span>
                    
                    <div className="leading-tight flex-1">
                      <span className="font-mono text-[8px] font-bold text-slate-400 block uppercase">{node.level}</span>
                      <p className={`font-display text-xs font-bold ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{node.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: detailed content of advice block */}
        <div className="md:col-span-3 flex flex-col">
          <div className="rounded-3xl border border-slate-100 bg-white shadow-sm shadow-slate-100 overflow-hidden flex-1 flex flex-col justify-between min-h-[400px]">
            {/* Advice card header details */}
            <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <span className="font-mono text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-100 uppercase px-2.5 py-0.5 rounded-full">
                {currentActiveNode.level} Blueprint
              </span>
              <span className="text-[10px] font-medium text-slate-400 font-sans">Corporate coaching</span>
            </div>

            {/* Advice details body */}
            <div className="flex-1 p-6 flex flex-col justify-center">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                    <Bookmark className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-black text-slate-800 text-sm tracking-tight leading-none">
                      {currentActiveNode.title}
                    </h3>
                    <p className="font-sans text-[11px] text-slate-400 mt-1 leading-none">{currentActiveNode.description}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-rose-100/50 bg-rose-50/30 relative overflow-hidden" id="growth-node-advice">
                  <div className="flex items-center gap-2 mb-2">
                    <Bot className="h-4.5 w-4.5 text-rose-500" />
                    <span className="font-mono text-[8px] font-black text-rose-600 uppercase tracking-widest pl-1">AI Mentor memo:</span>
                  </div>
                  <p className="font-sans text-xs text-slate-600 leading-relaxed font-sans">{currentActiveNode.advice}</p>
                </div>
              </div>
            </div>

            {/* Applies optimizations */}
            <div className="bg-slate-50 px-5 py-4 border-t border-slate-105 flex items-center justify-between gap-3 text-xs leading-none">
              <span className="text-slate-400 font-semibold font-mono text-[9px] uppercase">Companion Active. Secure employee coordinates.</span>
              <button
                onClick={() => onNavigate('LANDING')}
                className="group flex cursor-pointer items-center justify-center gap-1 bg-slate-900 text-white font-display text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-slate-800"
              >
                <span>Navigate to Roadmap Home</span>
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
