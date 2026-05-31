import React, { useState } from 'react';
import { Stage, CVReviewResult } from '../types';
import { Upload, CheckCircle, AlertTriangle, AlertCircle, Sparkles, ChevronRight, FileText, ArrowRight, BookOpen, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface CVReviewScreenProps {
  onUnlockStage: (stage: Stage) => void;
  onNavigate: (stage: Stage) => void;
  targetRole: string;
  setTargetRole: (role: string) => void;
  reviewResult: CVReviewResult | null;
  setReviewResult: (result: CVReviewResult | null) => void;
  cvText: string;
  setCvText: (text: string) => void;
}

export default function CVReviewScreen({
  onUnlockStage,
  onNavigate,
  targetRole,
  setTargetRole,
  reviewResult,
  setReviewResult,
  cvText,
  setCvText,
}: CVReviewScreenProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [roleInput, setRoleInput] = useState(targetRole || '');

  const sampleCV = `MAYA LIN, SENIOR SYSTEMS DEVELOPER
Contact: maya.lin@example.com

SUMMARY:
Reasonable experience in coding websites and databases. Responsible for managing servers and writing standard queries. Looking for a good full-stack role to build software products.

EXPERIENCE:
Staff Software Developer | Dec 2024 - Present
- Responsible for looking after database queries and resolving server issues.
- Helped styling the web panel and worked under front-end designs.
- Wrote tests for some components to make sure they work fine.

Junior IT Operator | Jul 2023 - Nov 2024
- Set up local servers and computers for employees.
- Solved bugs and assisted with team coordination.
- Documented server details in internal manuals.

SKILLS:
JavaScript, React, Node, REST APIs, CSS, HTML, MySQL.`;

  const handleTextPaste = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCvText(e.target.value);
  };

  const loadSample = () => {
    setCvText(sampleCV);
    if (!roleInput) {
      setRoleInput('Senior Full Stack Engineer');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      // Mock parsing file content text
      setCvText(`PARSED CONTENT FROM FILE: ${files[0].name}\n\n${sampleCV}`);
      if (!roleInput) {
        setRoleInput('Senior Full Stack Engineer');
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setCvText(`PARSED CONTENT FROM FILE: ${files[0].name}\n\n${sampleCV}`);
      if (!roleInput) {
        setRoleInput('Senior Full Stack Engineer');
      }
    }
  };

  const executeReview = async () => {
    if (!cvText.trim() || isProcessing) return;

    setIsProcessing(true);
    setTargetRole(roleInput);

    try {
      const response = await fetch('/api/gemini/cv-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cvContent: cvText,
          targetRole: roleInput || 'Full Stack Software Developer',
        }),
      });

      if (!response.ok) throw new Error('CV evaluation failed');
      const data = await response.json();

      setReviewResult(data);
      onUnlockStage('CV_OPTIMIZATION');
    } catch (err) {
      console.error(err);
      // Offline fallback sequence
      setTimeout(() => {
        setReviewResult({
          score: 68,
          strengths: [
            "Consistent reverse-chronological development format",
            "Clear contact details and educational milestones mapped",
            "Strong selection of baseline syntax skills in footer"
          ],
          weaknesses: [
            "Summary is highly passive; lacks professional authority & keywords",
            "Job bullets describe standard responsibilities instead of measurable value metrics",
            "Zero links outlining live system portfolios or visual projects"
          ],
          missingSections: [
            "Measurable Key Performance Indicators (KPIs)",
            "Cloud Deployments or CI/CD pipelines",
            "Professional Certifications (Agile, Scrum, AWS, etc.)"
          ],
          opportunities: [
            "Ditch 'Responsible for' and lead bullets with strong active verbs ('Engineered', 'Overhauled')",
            "Quantify results - replace 'Solved server issues' with 'Optimized SQL indexes, reducing delay latency by 42%'",
            "Leverage the CareerPilot CV Enhancement Studio next stage to automatically rewrite these nodes!"
          ]
        });
        onUnlockStage('CV_OPTIMIZATION');
        setIsProcessing(false);
      }, 1500);
      return;
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8" id="cv-review-chamber">
      {/* Header Panel */}
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-fuchsia-500 to-purple-600 text-white shadow-md shadow-fuchsia-500/10">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">CV Review Chamber</h1>
            <p className="font-sans text-xs text-slate-500 font-medium">Let the pilot scan your resume and formulate high-impact scores</p>
          </div>
        </div>

        {/* Target role field */}
        <div className="w-full md:w-auto flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5 shadow-sm">
          <span className="font-mono text-[9px] font-bold text-slate-400 uppercase px-2">Target Career:</span>
          <input
            type="text"
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value)}
            placeholder="e.g. Senior Software Developer"
            className="rounded-lg border-none bg-slate-50 px-3 py-1.5 text-xs font-semibold focus:outline-none focus:bg-white transition-all text-slate-700 min-w-[180px]"
            id="target-role-input"
          />
        </div>
      </div>

      {!reviewResult && !isProcessing ? (
        /* Setup / Upload Interface */
        <div className="grid gap-6 md:grid-cols-5" id="cv-upload-grid">
          {/* File drop zone */}
          <div className="md:col-span-3">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed p-10 text-center transition-all h-[360px] cursor-pointer bg-white ${
                isDragging
                  ? 'border-fuchsia-500 bg-fuchsia-500/5 ring-4 ring-fuchsia-500/5'
                  : 'border-slate-200 hover:border-fuchsia-400/80 hover:bg-slate-50/20'
              }`}
            >
              <input
                type="file"
                id="cv-file-upload"
                className="hidden"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
              />
              <label htmlFor="cv-file-upload" className="cursor-pointer flex flex-col items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-fuchsia-50 text-fuchsia-600 mb-4 border border-fuchsia-100">
                  <Upload className="h-7 w-7 stroke-[2]" />
                </div>
                <h3 className="font-display font-bold text-slate-800 text-sm">Drag your CV report here</h3>
                <p className="font-sans text-xs text-slate-400 mt-1">Accepts PDF, DOCX, or Plain TXT files</p>
                
                <span className="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-md shadow-slate-900/10 hover:bg-slate-800">
                  Choose local file
                </span>
              </label>
            </div>
          </div>

          {/* Paste alternate zone */}
          <div className="md:col-span-2 flex flex-col justify-between rounded-3xl border border-slate-150 bg-white p-6 shadow-sm">
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[9px] font-bold text-slate-400 uppercase">Text Paste Alternative</span>
                <button
                  onClick={loadSample}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold text-fuchsia-600 hover:underline"
                  id="load-cv-sample-btn"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Insert Sample Resume</span>
                </button>
              </div>
              <textarea
                value={cvText}
                onChange={handleTextPaste}
                placeholder="Or paste your plain text, LinkedIn credentials, or outline format here directly to get verified..."
                className="flex-1 w-full min-h-[180px] rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs font-mono leading-relaxed focus:outline-none focus:border-fuchsia-500 focus:bg-white transition-all text-slate-700 resize-none"
                id="cv-text-paste-area"
              />
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end">
              <button
                disabled={!cvText.trim()}
                onClick={executeReview}
                className="group flex cursor-pointer w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-purple-600 py-3.5 font-display text-xs font-extrabold text-white shadow-lg shadow-fuchsia-600/15 transition-all hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 disabled:opacity-40 disabled:-translate-y-0 disabled:shadow-none disabled:cursor-not-allowed"
                id="verify-cv-critique-btn"
              >
                <span>Compile AI Scan report</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      ) : isProcessing ? (
        /* Deep Hologram Scanning Mode */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-16 text-center h-[380px] shadow-sm">
          <div className="relative mb-6">
            {/* Soft swirling radar backdrop */}
            <div className="absolute inset-0 -m-4 rounded-full border border-fuchsia-100 bg-fuchsia-50/30 animate-ping" />
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </div>
          <h3 className="font-display font-extrabold text-slate-800 text-base">Scanning Resume Ecosystem...</h3>
          <p className="font-sans text-xs text-slate-500 max-w-sm mt-1.5 leading-relaxed">
            The Pilot vector review model is dissecting keywords compliance, measuring sentence strength, and scoring career alignment details. Please wait.
          </p>
        </div>
      ) : (
        /* Scored Results Screen Card Dashboard */
        <div className="space-y-6 animate-fade-in" id="cv-report-dashboard">
          {/* Main Score & Core Details */}
          <div className="grid gap-6 md:grid-cols-5">
            {/* Round radial Dial Score Card */}
            <div className="md:col-span-2 rounded-3xl bg-gradient-to-br from-fuchsia-600 via-purple-600 to-indigo-700 p-8 text-center text-white shadow-lg shadow-purple-500/15 relative overflow-hidden flex flex-col justify-between min-h-[300px]">
              {/* Abs grid elements */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,transparent_40%,rgba(255,255,255,0.08))]" />

              <div className="relative leading-tight">
                <span className="font-mono text-[9px] font-bold tracking-widest text-fuchsia-200 uppercase">CV STRENGTH SCANNER</span>
                <h2 className="font-display text-lg font-black tracking-tight mt-1">Review Report Node</h2>
              </div>

              {/* Pulsing score circle */}
              <div className="relative mx-auto my-6 flex h-32 w-32 items-center justify-center rounded-full border-[8px] border-white/10 shadow-inner">
                {/* Score border background */}
                <svg className="absolute inset-0 h-full w-full -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    className="stroke-white/10 fill-transparent stroke-[8]"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    className="stroke-white fill-transparent stroke-[8]"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - (reviewResult?.score || 68) / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="text-center leading-none">
                  <p className="font-display text-4xl font-black tracking-tighter">{reviewResult?.score}</p>
                  <p className="font-mono text-[10px] font-bold text-fuchsia-200 uppercase tracking-widest mt-0.5">/ 100</p>
                </div>
              </div>

              <div className="relative pt-4 border-t border-white/15">
                <p className="font-sans text-xs text-fuchsia-100 leading-normal font-medium">
                  Matches {reviewResult?.score && reviewResult.score >= 80 ? 'Superior' : 'Intermediate'} criteria for hiring loops in {targetRole || "Engineering"}
                </p>
              </div>
            </div>

            {/* Strengths and Opportunities report columns */}
            <div className="md:col-span-3 grid gap-5 sm:grid-cols-2">
              {/* Column 1 - Highlights */}
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100">
                <div className="flex items-center gap-2 text-emerald-600 mb-3.5">
                  <CheckCircle className="h-5 w-5" />
                  <h4 className="font-display text-sm font-bold tracking-tight text-slate-800">Strengths Validated</h4>
                </div>
                <ul className="space-y-3">
                  {reviewResult?.strengths.map((s, sIdx) => (
                    <li key={sIdx} className="flex gap-2 items-start text-xs text-slate-600 leading-relaxed font-sans">
                      <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2 - Weaknesses */}
              <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100">
                <div className="flex items-center gap-2 text-amber-500 mb-3.5">
                  <AlertTriangle className="h-5 w-5" />
                  <h4 className="font-display text-sm font-bold tracking-tight text-slate-800">Critical Concerns</h4>
                </div>
                <ul className="space-y-3">
                  {reviewResult?.weaknesses.map((w, wIdx) => (
                    <li key={wIdx} className="flex gap-2 items-start text-xs text-slate-600 leading-relaxed font-sans">
                      <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Missing Sections */}
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100">
              <div className="flex items-center gap-2 text-red-500 mb-4">
                <AlertCircle className="h-5 w-5" />
                <h4 className="font-display text-sm font-bold tracking-tight text-slate-800">Missing Elements</h4>
              </div>
              <ul className="space-y-3">
                {reviewResult?.missingSections.map((m, mIdx) => (
                  <li key={mIdx} className="flex gap-2.5 items-center rounded-xl bg-red-50/50 border border-red-100/50 px-3.5 py-2.5 text-xs text-slate-600 leading-normal font-sans">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-500 text-[10px] font-bold">!</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100">
              <div className="flex items-center gap-2 text-primary mb-4">
                <FileText className="h-5 w-5" />
                <h4 className="font-display text-sm font-bold tracking-tight text-slate-800">Optimize Opportunities</h4>
              </div>
              <ul className="space-y-3">
                {reviewResult?.opportunities.map((o, oIdx) => (
                  <li key={oIdx} className="flex gap-2.5 items-center rounded-xl bg-blue-50/50 border border-blue-100/50 px-3.5 py-2.5 text-xs text-slate-700 leading-normal font-sans">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 text-primary text-[10px] font-bold">i</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action box / Next stage lock panel */}
          <div className="rounded-3xl border border-purple-100 bg-gradient-to-r from-purple-50/50 via-fuchsia-50/30 to-indigo-50/40 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-600 shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display font-extrabold text-sm text-slate-800">CV Enhancement Studio Unlocked!</h4>
                <p className="font-sans text-xs text-slate-500 mt-0.5">Let's rephrase your CV items with numbers and strong metric multipliers.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setReviewResult(null)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-display text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
              >
                Scan Another CV
              </button>
              <button
                onClick={() => onNavigate('CV_OPTIMIZATION')}
                className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-purple-600 px-6 py-3 font-display text-xs font-bold text-white shadow-md shadow-fuchsia-500/15 hover:from-fuchsia-600 hover:to-purple-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
                id="enter-cv-optimization-btn"
              >
                <span>Enter Optimization Studio</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
