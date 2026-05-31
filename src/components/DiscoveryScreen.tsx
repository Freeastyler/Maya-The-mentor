import React, { useState, useRef, useEffect } from 'react';
import { Stage, ChatMessage } from '../types';
import { Bot, User, ArrowRight, Sparkles, CheckCircle2, ChevronRight, RefreshCw, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DiscoveryScreenProps {
  onUnlockStage: (stage: Stage) => void;
  onNavigate: (stage: Stage) => void;
  username: string;
  setUsername: (name: string) => void;
  targetRole: string;
  setTargetRole: (role: string) => void;
}

export default function DiscoveryScreen({
  onUnlockStage,
  onNavigate,
  username,
  setUsername,
  targetRole,
  setTargetRole,
}: DiscoveryScreenProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: `Hello! I am your Pilot AI Mentor. Before we design your career path or optimize your CV, let's learn more about you. To get started, what is your first name?`,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [completion, setCompletion] = useState(15);
  const [suggestions, setSuggestions] = useState<string[]>(['Maya', 'Elena', 'Alex', 'David']);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle message sending to backend Express Gemini Discovery route
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // Add User response
    const nextHistory = [...messages, { sender: 'user' as const, text: textToSend }];
    setMessages(nextHistory);
    setInputText('');
    setIsLoading(true);

    // Contextual local properties updates as we go
    if (messages.length === 1) {
      // First answer was name
      const nameParsed = textToSend.trim();
      setUsername(nameParsed);
    }

    try {
      const response = await fetch('/api/gemini/discovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: nextHistory.map((m) => `${m.sender}: ${m.text}`),
          lastAnswer: textToSend,
          username: username,
        }),
      });

      if (!response.ok) throw new Error('Failed to retrieve discovery response');
      const data = await response.json();

      setMessages((prev) => [...prev, { sender: 'ai', text: data.message }]);
      setCompletion(data.completion);
      setSuggestions(data.suggestedAnswers || []);

      // If we got the role answered, try to parse it or save it in global state
      if (nextHistory.length > 2 && !targetRole) {
        // Try parsing role from conversation or set last input as candidate role
        setTargetRole(textToSend);
      }

      if (data.stageUnlocked) {
        setIsUnlocked(true);
        onUnlockStage('CV_REVIEW');
      }
    } catch (err) {
      console.error(err);
      // Offline fallback sequence
      const answersCount = nextHistory.filter((m) => m.sender === 'user').length;
      let mockReply = '';
      let mockCompletion = 30;
      let mockSuggestions: string[] = [];

      if (answersCount === 1) {
        mockReply = `Welcome, ${textToSend}! It is a pleasure to guide you. Next, what degree or certification did you complete? Or what is your current background focus?`;
        mockCompletion = 45;
        mockSuggestions = ['B.Sc. Computer Science', 'Business Administration', 'Marketing Certified', 'No degree / Self-taught'];
      } else if (answersCount === 2) {
        mockReply = `Excellent choice! To pair you correctly with hiring managers, what specific roles interest you most? (e.g. Frontend Engineer, Marketing Lead, Junior Auditor)`;
        mockCompletion = 75;
        setTargetRole(textToSend);
        mockSuggestions = ['Junior Auditor', 'Frontend Developer', 'UX/UI Designer'];
      } else {
        mockReply = `Fantastic foundations! I have formulated your career discovery profile. You have completed this milestone! Let's proceed into the CV Review Chamber to grade your resume!`;
        mockCompletion = 100;
        setIsUnlocked(true);
        onUnlockStage('CV_REVIEW');
      }

      setTimeout(() => {
        setMessages((prev) => [...prev, { sender: 'ai', text: mockReply }]);
        setCompletion(mockCompletion);
        setSuggestions(mockSuggestions);
        setIsLoading(false);
      }, 700);
      return;
    } finally {
      setIsLoading(false);
    }
  };

  const resetDiscovery = () => {
    setMessages([
      {
        sender: 'ai',
        text: `Hello! I am your Pilot AI Mentor. Before we design your career path or optimize your CV, let's learn more about you. To get started, what is your first name?`,
      },
    ]);
    setCompletion(15);
    setSuggestions(['Maya', 'Elena', 'Alex', 'David']);
    setIsUnlocked(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8" id="discovery-chamber">
      {/* Mentor Intro Section */}
      <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/10">
            <Compass className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900">Career Discovery Hub</h1>
            <p className="font-sans text-xs text-slate-500 font-medium">Let's map out your vector profile so the pilot knows how to advise you</p>
          </div>
        </div>

        {/* Profile Completion Dial Dashboard */}
        <div className="flex items-center gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-2.5 shadow-sm">
          <div className="text-right">
            <p className="font-mono text-[9px] font-bold text-slate-400">PROFILE COMPILED</p>
            <p className="font-display font-black text-slate-800 text-sm">{completion}%</p>
          </div>
          {/* Flat horizontal slider indicator */}
          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Left Side AI Mentor avatar */}
        <div className="md:col-span-1">
          <div className="sticky top-24 rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-sm hover:shadow-md transition-all duration-300">
            <div className="relative mx-auto mb-3 h-16 w-16">
              <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-indigo-500 to-secondary text-white shadow-md">
                <Bot className="h-8 w-8" />
              </div>
            </div>
            <h3 className="font-display font-extrabold text-sm text-slate-800">C-Pilot AI</h3>
            <p className="font-mono text-[9px] font-semibold text-primary uppercase mt-0.5 tracking-wider font-semibold">Active Advisor</p>
            
            <p className="font-sans text-xs text-slate-500 mt-4 leading-relaxed font-sans">
              "Your answers create a custom profile template for CV rewrites and real simulated interviews."
            </p>

            <button
              onClick={resetDiscovery}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 py-2.5 font-display text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset Profile</span>
            </button>
          </div>
        </div>

        {/* Chat Stream Feed */}
        <div className="md:col-span-3 flex flex-col h-[520px] rounded-3xl border border-slate-100 bg-white overflow-hidden shadow-sm">
          {/* Message History Content Scroll Container */}
          <div className="flex-1 overflow-y-auto px-5 py-6 custom-scrollbar space-y-5">
            <AnimatePresence initial={false}>
              {messages.map((msg, index) => {
                const isAI = msg.sender === 'ai';
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={index}
                    className={`flex items-start gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAI && (
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary border border-blue-100">
                        <Bot className="h-4.5 w-4.5" />
                      </div>
                    )}
                    
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                      isAI
                        ? 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100'
                        : 'bg-primary text-white rounded-tr-none font-medium'
                    }`}>
                      {msg.text}
                    </div>

                    {!isAI && (
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-secondary border border-indigo-100">
                        <User className="h-4.5 w-4.5" />
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-start gap-3 justify-start"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-primary border border-blue-100">
                    <Bot className="h-4.5 w-4.5 animate-bounce" />
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-slate-400">
                    Pilot is synthesizing suggestions...
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={threadEndRef} />
          </div>

          {/* Quick Choice Suggestions Pills */}
          {!isUnlocked && suggestions.length > 0 && (
            <div className="bg-slate-50 border-t border-slate-100 px-5 py-3 flex flex-wrap gap-2 items-center">
              <span className="font-mono text-[9px] font-bold text-slate-400 uppercase mr-1">Suggested replies:</span>
              {suggestions.map((option, oIdx) => (
                <button
                  key={oIdx}
                  disabled={isLoading}
                  onClick={() => handleSendMessage(option)}
                  className="cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-display text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary hover:bg-blue-50/50 transition-all active:scale-95 disabled:opacity-50"
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {/* Completion payway banner */}
          {isUnlocked ? (
            <div className="bg-emerald-50/80 border-t border-emerald-100 p-5 text-center flex flex-col items-center justify-center">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm shadow-emerald-500/10 mb-2">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h4 className="font-display font-extrabold text-sm text-slate-800">Chamber Key Unlocked!</h4>
              <p className="font-sans text-xs text-slate-500 mt-0.5 mb-4 max-w-md">
                Splendid, your career vector details have been registered. The CV Review Chamber is ready to perform critical rating assessments of your resume.
              </p>
              
              <button
                onClick={() => onNavigate('CV_REVIEW')}
                className="group flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-display text-xs font-bold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-600 transition-all hover:-translate-y-0.5 active:translate-y-0"
                id="unlocked-discovery-continue-btn"
              >
                <span>Enter CV Review Chamber</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          ) : (
            /* Input entry bar */
            <div className="border-t border-slate-200/80 p-4 bg-white">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputText);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type your message with past experiences or choices..."
                  className="flex-1 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3 text-sm font-sans focus:outline-none focus:border-primary focus:bg-white transition-all text-slate-800"
                  id="discovery-chat-input"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isLoading}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-primary text-white shadow-md hover:bg-blue-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
                  id="discovery-chat-submit"
                >
                  <ArrowRight className="h-5 w-5 stroke-[2.5]" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
