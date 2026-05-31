import React, { useState, useEffect, useRef } from 'react';
import { Stage, InterviewQnA, InterviewEvaluation } from '../types';
import { ShieldAlert, Bot, User, Send, Play, RefreshCw, Layers, Sparkles, Award, BarChart2, Star, CheckCircle2, ChevronRight, Loader2, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InterviewProps {
  onUnlockStage: (stage: Stage) => void;
  onNavigate: (stage: Stage) => void;
  targetRole: string;
  username: string;
  interviewHistory: InterviewQnA[];
  setInterviewHistory: React.Dispatch<React.SetStateAction<InterviewQnA[]>>;
  interviewGrading: InterviewEvaluation | null;
  setInterviewGrading: (grading: InterviewEvaluation | null) => void;
}

export default function InterviewScreen({
  onUnlockStage,
  onNavigate,
  targetRole,
  username,
  interviewHistory,
  setInterviewHistory,
  interviewGrading,
  setInterviewGrading,
}: InterviewProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [isTalking, setIsTalking] = useState(false); // speaking avatar state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [interviewHistory, isAnalyzing]);

  const startInterview = async () => {
    setIsRunning(true);
    setInterviewHistory([]);
    setInterviewGrading(null);
    setQuestionIndex(0);
    setIsTalking(true);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/gemini/interview-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: targetRole || 'Full Stack Engineer',
          history: [],
          questionIndex: 0,
        }),
      });

      if (!response.ok) throw new Error('Interviewer question initialization failed');
      const data = await response.json();
      setCurrentQuestion(data.question);
    } catch (err) {
      console.error(err);
      // Offline fallback first item
      setCurrentQuestion(`Good afternoon, ${username || 'Maya'}. Let's begin the interview. Tell me about yourself. What sparked your focus on ${targetRole || 'Software Engineering'} and why are you pursuing this?`);
    } finally {
      setIsTalking(false);
      setIsAnalyzing(false);
    }
  };

  const submitAnswer = async () => {
    if (!userAnswer.trim() || isAnalyzing) return;

    const answerCaptured = userAnswer;
    setUserAnswer('');
    setIsAnalyzing(true);

    // Save QnA item to history list
    const updatedHistory = [...interviewHistory, { question: currentQuestion, answer: answerCaptured }];
    setInterviewHistory(updatedHistory);

    const nextIndex = questionIndex + 1;
    setQuestionIndex(nextIndex);

    // If it is the 3rd question, conclude and compile the grade report card!
    if (nextIndex >= 3) {
      try {
        const response = await fetch('/api/gemini/interview-evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetRole: targetRole || 'Full Stack Developer',
            interviewHistory: updatedHistory,
            username: username,
          }),
        });

        if (!response.ok) throw new Error('Grading report retrieval failed');
        const report = await response.json();

        setInterviewGrading(report);
        setIsRunning(false);
        onUnlockStage('APPLICATION_MISSION');
      } catch (err) {
        console.error(err);
        // Offline fallback grading report card
        setTimeout(() => {
          setInterviewGrading({
            overallPerformance: 88,
            scores: {
              confidence: 90,
              communication: 100,
              professionalism: 92,
              technical: 85
            },
            feedback: `Tremendous work speaking with clear executive presence, ${username || 'Maya'}! You structured answers beautifully analogous to the STAR strategy. Your tech details on indexing are stands outs. To scale critical elite scores, append exact volume figures (e.g. 'reduced latency by 45%') to your experiences.`
          });
          setIsRunning(false);
          onUnlockStage('APPLICATION_MISSION');
          setIsAnalyzing(false);
        }, 1200);
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    // Otherwise, fetch next question
    setIsTalking(true);
    try {
      const response = await fetch('/api/gemini/interview-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: targetRole || 'Full Stack Developer',
          history: updatedHistory.map((item) => `Q: ${item.question}\nA: ${item.answer}`),
          questionIndex: nextIndex,
        }),
      });

      if (!response.ok) throw new Error('Failed to retrieve next question');
      const data = await response.json();
      setCurrentQuestion(data.question);
    } catch (err) {
      console.error(err);
      // Offline fallback question sequence
      if (nextIndex === 1) {
        setCurrentQuestion(`Excellent. Can you describe a challenging technical bottleneck you faced in a past project, how you resolved it, and what the precise quantitative outcome was?`);
      } else {
        setCurrentQuestion(`Great. In a fast-paced environment, conflicts often happen between developers and product targets. How do you handle alignment and push-backs?`);
      }
    } finally {
      setIsTalking(false);
      setIsAnalyzing(false);
    }
  };

  const loadStarSample = () => {
    if (questionIndex === 0) {
      setUserAnswer(`My name is ${username || 'Maya'}. Outside of studying ${targetRole || 'systems design'}, I specialize in optimizing database pipelines. In my past role as software engineer, I noticed system delays. I resolved the issue by indexing key SQL columns, which boosted data throughput by 42%.`);
    } else if (questionIndex === 1) {
      setUserAnswer("We faced a major performance bottleneck where server responses spiked during peak traffic. I orchestrated Redis caching at the layer boundary and load balanced the endpoints. This decreased search response delays from 1.5s down to 250ms.");
    } else {
      setUserAnswer("I prioritize active transparency. When a product target contradicts architectural health, I plot a timeline comparing short-term coding speed with long-term maintenance debt. We usually align on a modular prototype to validate hypotheses early.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8" id="interview-simulation-chamber">
      {/* Header element */}
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-red-500 text-white shadow-md shadow-amber-500/10">
            <Video className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">AI Interview Arena</h1>
            <p className="font-sans text-xs text-slate-500 font-medium font-sans">Step inside our high-stakes simulator chamber. Practice, analyze, and master the STAR methodology.</p>
          </div>
        </div>

        {/* Current phase indicators */}
        <div className="flex items-center gap-2 rounded-xl bg-orange-50 border border-orange-100 px-3.5 py-1.5 shadow-sm">
          <Bot className="h-4 w-4 text-orange-600 animate-pulse" />
          <span className="font-display text-xs font-bold text-slate-800">Target Track: {targetRole || "Software Developer"}</span>
        </div>
      </div>

      {!isRunning && !interviewGrading ? (
        /* Setup Launch screen card */
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center max-w-2xl mx-auto shadow-sm" id="interview-intro-card">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
            <Video className="h-8 w-8 animate-pulse" />
          </div>
          <h2 className="font-display text-2xl font-black text-slate-800 tracking-tight">Simulate Real Interview Rooms</h2>
          <p className="font-sans text-xs text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
            Welcome, {username || 'Candidate'}. In our Interview Arena, you will face 3 tailored behavioral and situational questions matching {targetRole || 'the role'}. Speak naturally or type structures matching the STAR method.
          </p>

          <div className="mt-8 p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50 max-w-sm mx-auto text-left flex gap-3 text-xs text-slate-600 font-sans leading-relaxed">
            <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700 font-bold font-mono">!</span>
            <span>
              Tip: Answer sequentially. You can click "STAR Answer Template" during inputs for quick debug simulations.
            </span>
          </div>

          <button
            onClick={startInterview}
            className="mt-8 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-red-500 px-8 py-4 font-display font-bold text-white shadow-lg shadow-orange-500/15 hover:from-amber-600 hover:to-red-600 transition-all hover:-translate-y-0.5 active:translate-y-0"
            id="start-interview-btn"
          >
            <span>Lock & Enter Simulation</span>
            <Play className="h-4.5 w-4.5 fill-current" />
          </button>
        </div>
      ) : isRunning ? (
        /* Active Video Conference Simulator view */
        <div className="grid gap-6 md:grid-cols-5" id="active-interview-grid">
          {/* Custom scoped micro-animations style */}
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes eq-scale-play {
              0%, 100% { transform: scaleY(0.25); }
              50% { transform: scaleY(1); }
            }
            .eq-bar-act {
              transform-origin: bottom;
              animation: eq-scale-play 0.7s ease-in-out infinite;
            }
          `}} />

          {/* Left panel - transcript checklist */}
          <div className="md:col-span-2 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 flex flex-col justify-between h-[450px]">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-2">
                <h4 className="font-display font-bold text-slate-800 text-sm">Room Transcript</h4>
                <span className="font-mono text-[9px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded uppercase">
                  Q: {questionIndex + 1} / 3
                </span>
              </div>

              {/* Scrollable conversation thread */}
              <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1.5 custom-scrollbar">
                {interviewHistory.map((item, index) => (
                  <div key={index} className="space-y-2 text-xs">
                    <p className="font-semibold text-slate-400 font-mono">HR DIRECTOR:</p>
                    <p className="font-sans text-slate-600 bg-slate-50 rounded-lg p-2.5">{item.question}</p>
                    <p className="font-semibold text-primary font-mono text-right">YOU:</p>
                    <p className="font-sans text-slate-800 font-medium bg-blue-50/40 border border-blue-50 rounded-lg p-2.5">{item.answer}</p>
                  </div>
                ))}
                
                {isAnalyzing && (
                  <div className="text-xs text-slate-400 font-mono animate-pulse">
                    Analyzing transmission...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Micro stats indicators */}
            <div className="border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 font-semibold uppercase">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Camera Stream ACTIVE (24FPS)</span>
              </div>
            </div>
          </div>

          {/* Right panel - Live viewport */}
          <div className="md:col-span-3 rounded-3xl border border-slate-105 bg-slate-905 overflow-hidden shadow-sm flex flex-col justify-between h-[450px] relative bg-slate-900">
            {/* Overlay indicators */}
            <div className="p-4 flex items-center justify-between z-10 text-white bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-ping" />
                <span className="font-mono text-[9px] font-bold tracking-widest uppercase">REC • STUDIO SIM</span>
              </div>
              <span className="font-display text-xs font-semibold text-white/80">C-Pilot Human Resource Director</span>
            </div>

            {/* Central Animated Speaking Face Frame */}
            <div className="flex-1 flex flex-col items-center justify-center relative p-8">
              {/* Waves pulses */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={`rounded-full border border-white/5 bg-white/5 transition-all duration-700 ${
                  isTalking ? 'h-52 w-52 animate-ping' : 'h-40 w-40'
                }`} />
                <div className={`absolute rounded-full border border-white/10 bg-white/5 transition-all duration-700 ${
                  isTalking ? 'h-40 w-40 animate-pulse' : 'h-28 w-28'
                }`} />
              </div>

              {/* Holographic scanner mesh overlay */}
              <div className="absolute inset-x-0 top-0 h-0.5 bg-cyan-500/20 shadow-[0_0_15px_#06b6d4] animate-[bounce_4s_infinite]" />

              <div className="flex flex-col items-center gap-2 z-10">
                {/* Round camera model */}
                <div className="h-24 w-24 relative rounded-full bg-gradient-to-tr from-amber-500 to-red-500 flex items-center justify-center text-white border-4 border-slate-800 shadow-xl transition-transform hover:scale-105">
                  <Video className="h-10 w-10 animate-pulse" />
                  
                  {/* Neon ring surrounding avatar */}
                  <div className="absolute -inset-1.5 rounded-full border-2 border-dashed border-red-400/40 animate-[spin_20s_linear_infinite]" />
                </div>

                {/* Cyber Equalizer Frequency Waves */}
                <div className="flex items-end gap-1 h-6 mt-1.5 justify-center">
                  <span className={`w-1 bg-red-400 rounded-full eq-bar-act ${isTalking ? '' : 'h-1.5'}`} style={{ height: isTalking ? '20px' : '3px', animationDelay: '0.1s' }} />
                  <span className={`w-1 bg-orange-400 rounded-full eq-bar-act ${isTalking ? '' : 'h-1.5'}`} style={{ height: isTalking ? '24px' : '3px', animationDelay: '0.3s' }} />
                  <span className={`w-1 bg-amber-400 rounded-full eq-bar-act ${isTalking ? '' : 'h-1.5'}`} style={{ height: isTalking ? '16px' : '3px', animationDelay: '0.5s' }} />
                  <span className={`w-1 bg-yellow-400 rounded-full eq-bar-act ${isTalking ? '' : 'h-1.5'}`} style={{ height: isTalking ? '28px' : '3px', animationDelay: '0.2s' }} />
                  <span className={`w-1 bg-amber-400 rounded-full eq-bar-act ${isTalking ? '' : 'h-1.5'}`} style={{ height: isTalking ? '20px' : '3px', animationDelay: '0.4s' }} />
                  <span className={`w-1 bg-orange-400 rounded-full eq-bar-act ${isTalking ? '' : 'h-1.5'}`} style={{ height: isTalking ? '24px' : '3px', animationDelay: '0.6s' }} />
                  <span className={`w-1 bg-red-400 rounded-full eq-bar-act ${isTalking ? '' : 'h-1.5'}`} style={{ height: isTalking ? '14px' : '3px', animationDelay: '0.15s' }} />
                </div>
              </div>

              {/* Active question bubble text / HUD theme */}
              <div className="z-10 mt-6 max-w-md bg-white/95 rounded-2xl p-4 shadow-xl border border-slate-200 text-xs text-slate-800 leading-relaxed text-center relative font-medium">
                {currentQuestion || "Initializing directory pipelines..."}
                {/* Arrow indicator */}
                <div className="absolute top-0 left-1/2 -mt-1.5 -ml-1.5 h-3 w-3 rotate-45 bg-white/95" />
              </div>
            </div>

            {/* Answer and submit bar with active STAR analyzer */}
            <div className="p-4 bg-white/95 backdrop-blur-md z-10 border-t border-slate-200 flex flex-col gap-2">
              {/* STAR analysis indicator badges */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">STAR Quality Indicators:</span>
                  <div className="flex gap-2">
                    {/* S/T */}
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-display border transition-all flex items-center gap-1 ${
                      /\b(when|at|role|project|task|responsible|featured|was|managing|monitoring|company|during|experience|problem|issue)\b/i.test(userAnswer)
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm'
                        : 'bg-slate-50 text-slate-400 border-slate-100'
                    }`}>
                      <span>S/T context</span>
                      {/\b(when|at|role|project|task|responsible|featured|was|managing|monitoring|company|during|experience|problem|issue)\b/i.test(userAnswer) && <span className="text-[8px]">✓</span>}
                    </span>

                    {/* A */}
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-display border transition-all flex items-center gap-1 ${
                      /\b(engineered|overhauled|optimized|developed|built|managed|implemented|designed|created|integrated|resolved|fixed|refactored|reduced|led|crafted|architected|programmed|wrote)\b/i.test(userAnswer)
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm'
                        : 'bg-slate-50 text-slate-400 border-slate-100'
                    }`}>
                      <span>Action Applied</span>
                      {/\b(engineered|overhauled|optimized|developed|built|managed|implemented|designed|created|integrated|resolved|fixed|refactored|reduced|led|crafted|architected|programmed|wrote)\b/i.test(userAnswer) && <span className="text-[8px]">✓</span>}
                    </span>

                    {/* R */}
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-display border transition-all flex items-center gap-1 ${
                      /\b(\d+%|\d+\s*k|\d+\s*ms|\d+\s*sec|\d+x|percent|throughput|decreased|increased|saved|metric|revenue|latency)\b/i.test(userAnswer)
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm'
                        : 'bg-slate-50 text-slate-400 border-slate-100'
                    }`}>
                      <span>Metrics/Result</span>
                      {/\b(\d+%|\d+\s*k|\d+\s*ms|\d+\s*sec|\d+x|percent|throughput|decreased|increased|saved|metric|revenue|latency)\b/i.test(userAnswer) && <span className="text-[8px]">✓</span>}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={loadStarSample}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-bold text-amber-600 hover:underline"
                  id="star-sample-btn"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Use STAR Preset</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Type your adaptive STAR reply here..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs focus:outline-none focus:border-amber-500 focus:bg-white text-slate-800 font-sans"
                  id="interview-answer-input"
                  disabled={isAnalyzing}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitAnswer();
                  }}
                />
                <button
                  onClick={submitAnswer}
                  disabled={!userAnswer.trim() || isAnalyzing}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-red-500 text-white shadow-md disabled:opacity-45 disabled:cursor-not-allowed"
                  id="submit-interview-answer-btn"
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Evaluation report results dashboard card */
        <div className="space-y-6 animate-fade-in" id="interview-report-dashboard">
          {/* Main overview details */}
          <div className="grid gap-6 md:grid-cols-5">
            {/* Center Big Performance Circular Dial */}
            <div className="md:col-span-2 rounded-3xl bg-gradient-to-br from-amber-500 via-orange-600 to-red-700 p-8 text-center text-white shadow-lg shadow-orange-500/15 relative overflow-hidden flex flex-col justify-between min-h-[300px]">
              {/* Overlay graphics */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,transparent_40%,rgba(255,255,255,0.08))]" />

              <div className="relative">
                <span className="font-mono text-[9px] font-bold tracking-widest text-amber-200 uppercase">INTERVIEW PERFORMANCE</span>
                <h2 className="font-display text-lg font-black tracking-tight mt-1">Sim Report Card</h2>
              </div>

              <div className="relative my-4 flex h-32 w-32 items-center justify-center rounded-full border-[8px] border-white/10 shadow-inner mx-auto">
                {/* SVG circular dial line */}
                <svg className="absolute inset-0 h-full w-full -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    className="stroke-white/15 fill-transparent stroke-[8]"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    className="stroke-white fill-transparent stroke-[8]"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - (interviewGrading?.overallPerformance || 88) / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="text-center leading-none">
                  <p className="font-display text-4xl font-black tracking-tighter">{interviewGrading?.overallPerformance}%</p>
                  <p className="font-mono text-[10px] font-bold text-amber-200 uppercase tracking-widest mt-0.5">SCORE</p>
                </div>
              </div>

              <div className="relative pt-4 border-t border-white/15">
                <p className="font-sans text-xs text-amber-100 leading-normal font-medium">
                  Meets executive standard metrics for tier-1 Hiring cycles!
                </p>
              </div>
            </div>

            {/* Category breakdown meters */}
            <div className="md:col-span-3 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-2">
                  <BarChart2 className="h-5 w-5 text-amber-500" />
                  <h4 className="font-display text-sm font-bold tracking-tight text-slate-800">Competency Metric Meters</h4>
                </div>

                <div className="space-y-4" id="interview-meters-list">
                  {/* Meter 1 */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1 text-slate-600">
                      <span>Confidence Threshold</span>
                      <span className="font-mono">{interviewGrading?.scores.confidence}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-1000" style={{ width: `${interviewGrading?.scores.confidence}%` }} />
                    </div>
                  </div>

                  {/* Meter 2 */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1 text-slate-600">
                      <span>Communication Vocabulary</span>
                      <span className="font-mono">{interviewGrading?.scores.communication}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-orange-400 to-orange-500 transition-all duration-1000" style={{ width: `${interviewGrading?.scores.communication}%` }} />
                    </div>
                  </div>

                  {/* Meter 3 */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1 text-slate-600">
                      <span>Executive Professionalism</span>
                      <span className="font-mono">{interviewGrading?.scores.professionalism}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-1000" style={{ width: `${interviewGrading?.scores.professionalism}%` }} />
                    </div>
                  </div>

                  {/* Meter 4 */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold mb-1 text-slate-600">
                      <span>Technical Logic Depth</span>
                      <span className="font-mono">{interviewGrading?.scores.technical}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-1000" style={{ width: `${interviewGrading?.scores.technical}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Constructive Feedback memo card */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-100" id="interview-feedback-memo">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-50 pb-2">
              <Bot className="h-5 w-5 text-indigo-600" />
              <h3 className="font-display text-sm font-bold tracking-tight text-slate-800">Director's Feedback Memo</h3>
            </div>
            <p className="font-sans text-xs text-slate-600 leading-relaxed font-sans">{interviewGrading?.feedback}</p>
          </div>

          {/* Unlock action card */}
          <div className="rounded-3xl border border-amber-100 bg-gradient-to-r from-amber-50/50 via-orange-50/30 to-red-50/40 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600 shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display font-extrabold text-sm text-slate-800">Application Mission Unlocked!</h4>
                <p className="font-sans text-xs text-slate-500 mt-0.5">Let's map current job pipelines as campaign quests and lock in offers.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setInterviewGrading(null)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-display text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50"
              >
                Re-take Session
              </button>
              <button
                onClick={() => onNavigate('APPLICATION_MISSION')}
                className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 px-6 py-3 font-display text-xs font-bold text-white shadow-md shadow-orange-500/15 hover:from-amber-600 hover:to-red-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
                id="enter-application-missions-btn"
              >
                <span>Launch Application Mission</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
