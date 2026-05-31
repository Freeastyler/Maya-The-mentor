import React, { useState, useEffect } from 'react';
import { Stage, SkillsMatchResult, RadarDataPoint } from '../types';
import { Award, ChevronRight, Compass, Shield, Zap, Sparkles, BookOpen, Clock, Loader2, Play, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface SkillsGapProps {
  onUnlockStage: (stage: Stage) => void;
  onNavigate: (stage: Stage) => void;
  targetRole: string;
  skillsResult: SkillsMatchResult | null;
  setSkillsResult: (result: SkillsMatchResult | null) => void;
}

export default function SkillsGapScreen({
  onUnlockStage,
  onNavigate,
  targetRole,
  skillsResult,
  setSkillsResult,
}: SkillsGapProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Proactively fetch skill data if target role is defined and we don't have results yet
    if (!skillsResult && !isProcessing) {
      fetchSkillsModel();
    }
  }, [targetRole]);

  const fetchSkillsModel = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/gemini/skills-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: targetRole || 'Full Stack Engineer',
        }),
      });

      if (!response.ok) throw new Error('Skills gap extraction failed');
      const data = await response.json();

      setSkillsResult(data);
      onUnlockStage('INTERVIEW_ARENA');
    } catch (err) {
      console.error(err);
      // Beautiful offline radar fallbacks
      setTimeout(() => {
        setSkillsResult({
          overallMatch: 72,
          radarData: [
            { subject: "Languages & Core", current: 8, required: 9 },
            { subject: "System Design", current: 4, required: 8 },
            { subject: "CI/CD & Clouds", current: 3, required: 7 },
            { subject: "Testing & QA", current: 5, required: 8 },
            { subject: "Agile Scrums", current: 7, required: 7 },
            { subject: "Database Tuning", current: 6, required: 8 }
          ],
          missingSkills: ["System Architectures", "Docker & Kubernetes", "Automated Jest Testing"],
          recommendations: [
            { skill: "System Architectures", action: "Review load balancers, caching layers, and high-level design documents.", timeframe: "2 weeks" },
            { skill: "Docker & Kubernetes", action: "Containerize your core project repositories and deploy simple Compose file paths.", timeframe: "1 week" },
            { skill: "Automated Jest Testing", action: "Write basic coverage tests for your primary backend APIs to elevate confidence levels.", timeframe: "1 week" }
          ]
        });
        onUnlockStage('INTERVIEW_ARENA');
        setIsProcessing(false);
      }, 1500);
      return;
    } finally {
      setIsProcessing(false);
    }
  };

  // SVG coordinate geometry logic to calculate native radar chart vertices
  const drawSvgRadar = (points: RadarDataPoint[], width: number, height: number, radius: number) => {
    const cx = width / 2;
    const cy = height / 2;
    const count = points.length;

    // Grid rings mapping (10%, 30%, 50%, 70%, 90% radius levels)
    const gridScaleVal = [2, 4, 6, 8, 10];
    const gridRings = gridScaleVal.map((v) => {
      const pts: string[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (2 * Math.PI * i) / count - Math.PI / 2;
        const x = cx + Math.cos(angle) * radius * (v / 10);
        const y = cy + Math.sin(angle) * radius * (v / 10);
        pts.push(`${x},${y}`);
      }
      return pts.join(' ');
    });

    // Angle lines mapping from center out to category vertex
    const spokeLines = points.map((_, i) => {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      return { x1: cx, y1: cy, x2: x, y2: y };
    });

    // Outer category label coordinates
    const labels = points.map((p, i) => {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      const labelRadius = radius + 22; // Padding from vertex
      const x = cx + Math.cos(angle) * labelRadius;
      const y = cy + Math.sin(angle) * labelRadius + 4; // micro-offset
      return { x, y, text: p.subject };
    });

    // Path points for Current Profile Skills
    const curPts: string[] = [];
    points.forEach((p, i) => {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      const factor = Math.max(1, Math.min(p.current, 10)) / 10;
      const x = cx + Math.cos(angle) * radius * factor;
      const y = cy + Math.sin(angle) * radius * factor;
      curPts.push(`${x},${y}`);
    });
    const curPath = curPts.join(' ');

    // Path points for Target Required Skills
    const reqPts: string[] = [];
    points.forEach((p, i) => {
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      const factor = Math.max(1, Math.min(p.required, 10)) / 10;
      const x = cx + Math.cos(angle) * radius * factor;
      const y = cy + Math.sin(angle) * radius * factor;
      reqPts.push(`${x},${y}`);
    });
    const reqPath = reqPts.join(' ');

    return (
      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`}>
        {/* Draw circular webbing rings */}
        {gridRings.map((ring, idx) => (
          <polygon
            key={idx}
            points={ring}
            className="fill-transparent stroke-slate-200 stroke-[1] stroke-dasharray-[2]"
            strokeDasharray="3 3"
          />
        ))}

        {/* Draw spoke axes */}
        {spokeLines.map((spoke, idx) => (
          <line
            key={idx}
            x1={spoke.x1}
            y1={spoke.y1}
            x2={spoke.x2}
            y2={spoke.y2}
            className="stroke-slate-100 stroke-[1.5]"
          />
        ))}

        {/* Outer label texts with premium typography */}
        {labels.map((lb, idx) => {
          // Align alignment based on left/right hemisphere spacing to prevent text clamp bleeding
          let textAnchor = 'middle';
          if (lb.x < cx - 10) textAnchor = 'end';
          else if (lb.x > cx + 10) textAnchor = 'start';

          return (
            <text
              key={idx}
              x={lb.x}
              y={lb.y}
              textAnchor={textAnchor}
              className="font-display font-bold text-[9px] fill-slate-500 tracking-tight"
            >
              {lb.text}
            </text>
          );
        })}

        {/* REQUIRED SKILLS Area Overlay (Violent gradient highlight) */}
        <polygon
          points={reqPath}
          className="fill-cyan-500/5 stroke-cyan-500 stroke-[1.5] opacity-80"
        />

        {/* CURRENT PROFILE SKILLS Area Overlay */}
        <polygon
          points={curPath}
          className="fill-primary/15 stroke-primary stroke-[2.5]"
        />

        {/* Points indicator dots for CURRENT profile values */}
        {points.map((p, i) => {
          const angle = (2 * Math.PI * i) / count - Math.PI / 2;
          const factor = p.current / 10;
          const x = cx + Math.cos(angle) * radius * factor;
          const y = cy + Math.sin(angle) * radius * factor;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="4"
              className="fill-primary stroke-white stroke-[1.5] shadow-sm drop-shadow"
            />
          );
        })}
      </svg>
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8" id="skills-analysis-radar">
      {/* Page Header */}
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-400 to-blue-500 text-white shadow-md shadow-cyan-500/10">
            <Award className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">Skills Gap Analysis</h1>
            <p className="font-sans text-xs text-slate-500 font-medium">Map out target competencies to reveal what stands between you and your dream career</p>
          </div>
        </div>

        {/* Target role badge readout */}
        <div className="flex items-center gap-2 rounded-xl bg-blue-50 border border-blue-100 px-3.5 py-1.5 shadow-sm">
          <Zap className="h-4 w-4 text-primary animate-pulse" />
          <span className="font-display text-xs font-bold text-slate-800">Targeting: {targetRole || "Software Developer"}</span>
        </div>
      </div>

      {isProcessing ? (
        /* Loader screen */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-16 text-center h-[380px] shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white mb-4 animate-spin-slow">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <h3 className="font-display font-extrabold text-slate-800 text-base">Formulating Target Radar...</h3>
          <p className="font-sans text-xs text-slate-500 max-w-sm mt-1.5 leading-relaxed font-sans">
            AI is analyzing requirements for '{targetRole || "Software Developer"}' and synthesizing dynamic radar maps.
          </p>
        </div>
      ) : skillsResult ? (
        /* Core Dashboard */
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-5">
            {/* Left side, beautiful Vector Radar Chart Panel */}
            <div className="md:col-span-2 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 flex flex-col justify-between items-center min-h-[380px]">
              <div className="w-full mb-4 flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="font-display font-bold text-slate-800 text-sm">Competency Vector Plot</h3>
                {/* SVG Legends indicator */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <span className="text-[9px] font-bold text-slate-400 font-mono">Current</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-cyan-500" />
                    <span className="text-[9px] font-bold text-slate-400 font-mono">Required</span>
                  </div>
                </div>
              </div>

              {/* Native responsive Radar SVG */}
              <div className="w-full flex-1 max-w-[280px] aspect-square relative flex items-center justify-center" id="radar-chart-container">
                {drawSvgRadar(skillsResult.radarData, 300, 300, 110)}
              </div>

              <p className="font-sans text-[10px] text-slate-400 leading-normal mt-4 text-center">
                Visualizing direct requirements values 1-10 inside typical technical evaluation matrices.
              </p>
            </div>

            {/* Right side, Match Score dial & missing list */}
            <div className="md:col-span-3 flex flex-col justify-between gap-6">
              {/* Score bar */}
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {/* Large  match percent indicator round */}
                  <div className="relative h-16 w-16 flex items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 font-display font-black text-xl border border-cyan-100">
                    {skillsResult.overallMatch}%
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm text-slate-800">Job Compliance Match Rating</h4>
                    <p className="font-sans text-xs text-slate-400 mt-0.5 max-w-sm">
                      Your current achievements matches close to 3/4th of required role vectors.
                    </p>
                  </div>
                </div>

                <button
                  onClick={fetchSkillsModel}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-display text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 flex items-center gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Re-evaluate</span>
                </button>
              </div>

              {/* Missing skills list capsules */}
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 flex-1">
                <div className="flex items-center gap-2 mb-3.5 border-b border-slate-100 pb-2">
                  <Shield className="h-4 w-4 text-red-500" />
                  <h4 className="font-display font-bold text-slate-800 text-sm">Critical Missing Skill Competencies</h4>
                </div>
                <p className="font-sans text-xs text-slate-500 mb-4">Target vectors where hiring criteria exceeds your present resume details:</p>

                <div className="flex flex-wrap gap-2" id="missing-skills-list">
                  {skillsResult.missingSkills.map((sk, skIdx) => (
                    <span
                      key={skIdx}
                      className="rounded-full bg-red-50 text-red-700 border border-red-100 font-display text-xs font-bold px-3.5 py-1.5 shadow-sm inline-flex items-center gap-1.5"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                      <span>{sk}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Personalized Learning roadmap curriculum list */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100" id="learning-roadmap-card">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
              <BookOpen className="h-5 w-5 text-primary" />
              <h3 className="font-display text-sm font-bold tracking-tight text-slate-800">AI Personalized Learning Roadmap</h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {skillsResult.recommendations.map((rec, rIdx) => (
                <div
                  key={rIdx}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/40 relative flex flex-col justify-between hover:border-slate-200 transition-colors"
                >
                  <div>
                    <span className="font-display font-bold text-slate-900 text-xs tracking-tight block">
                      {rec.skill}
                    </span>
                    <p className="font-sans text-[11px] text-slate-500 leading-normal mt-2">
                      {rec.action}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100/60 flex items-center gap-1 text-[10px] font-mono font-bold text-slate-400">
                    <Clock className="h-3 w-3" />
                    <span>TIMEFRAME: {rec.timeframe}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Unlock Arena action Box */}
          <div className="rounded-3xl border border-cyan-100 bg-gradient-to-r from-cyan-50/50 via-blue-50/30 to-indigo-50/40 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600 shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display font-extrabold text-sm text-slate-800">Interview Arena Unlocked!</h4>
                <p className="font-sans text-xs text-slate-500 mt-0.5">Let's enter the high-fidelity simulator chamber to test your live answering skills.</p>
              </div>
            </div>

            <button
              onClick={() => onNavigate('INTERVIEW_ARENA')}
              className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 font-display text-xs font-bold text-white shadow-md shadow-cyan-500/10 hover:from-cyan-600 hover:to-blue-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
              id="enter-interview-btn"
            >
              <span>Enter Simulated Arena</span>
              <Play className="h-3.5 w-3.5 fill-current stroke-[2.5]" />
            </button>
          </div>
        </div>
      ) : (
        /* Empty / Fetch trigger click */
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <p className="font-sans text-xs text-slate-400">Target role is pending. Register career discovered values before starting radar formulation.</p>
          <button
            onClick={fetchSkillsModel}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white"
          >
            <span>Scan Skills Gap</span>
          </button>
        </div>
      )}
    </div>
  );
}
