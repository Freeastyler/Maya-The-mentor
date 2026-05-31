import React, { useEffect, useRef } from 'react';
import { Stage } from '../types';
import { Trophy, Compass, Star, ChevronRight, Award, Zap, Heart, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface OfferAchievementProps {
  onUnlockStage: (stage: Stage) => void;
  onNavigate: (stage: Stage) => void;
}

export default function OfferAchievementScreen({
  onUnlockStage,
  onNavigate,
}: OfferAchievementProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Responsive HTML5 Canvas Confetti Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle class template
    class ConfettiParticle {
      x = Math.random() * width;
      y = Math.random() * -height - 20;
      size = Math.random() * 8 + 5;
      rotation = Math.random() * 360;
      rotationSpeed = Math.random() * 4 - 2;
      speedX = Math.random() * 3 - 1.5;
      speedY = Math.random() * 3 + 2.5;
      color = `hsl(${Math.random() * 360}, 85%, 60%)`;

      update() {
        this.x += this.x > width || this.x < 0 ? -this.speedX : this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;

        if (this.y > height) {
          this.y = -20;
          this.x = Math.random() * width;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;
        // Draw little rectangles
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
      }
    }

    const particles: ConfettiParticle[] = Array.from({ length: 85 }, () => new ConfettiParticle());

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.update();
        p.draw();
      });

      animationFrameId = requestAnimationFrame(tick);
    };
    tick();

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const triggerGrowthPhase = () => {
    onUnlockStage('CAREER_GROWTH');
    onNavigate('CAREER_GROWTH');
  };

  return (
    <div className="relative min-h-[calc(100vh-70px)] pb-24 overflow-hidden bg-slate-50/20" id="victory-celebration-container">
      {/* Confetti absolute canvas Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 -z-5 pointer-events-none w-full h-full" id="confetti-view-port" />

      {/* Decorative radial glows */}
      <div className="absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-100/30 blur-3xl" />

      <section className="mx-auto max-w-4xl px-4 pt-16 sm:px-6 text-center">
        {/* Animated round Trophy Shield */}
        <motion.div
          initial={{ scale: 0.3, rotate: -25, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-yellow-400 via-amber-500 to-emerald-500 text-white shadow-xl shadow-amber-500/25 ring-8 ring-white"
        >
          <Trophy className="h-12 w-12 animate-float" />
        </motion.div>

        {/* Display Header Congrats */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-display text-4xl font-extrabold text-slate-900 sm:text-5xl tracking-tight leading-none"
          id="victory-greet-header"
        >
          Congratulations, Maya!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-slate-500 font-sans text-sm mt-3.5 max-w-lg mx-auto"
        >
          Your vectors have converged. You navigated the simulated rooms, optimized your cv checkpoints, and secured your dream professional offer!
        </motion.p>

        {/* Gamified stats comparison dashboard card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mx-auto mt-12 grid max-w-2xl gap-5 sm:grid-cols-3 rounded-3xl border border-slate-100 bg-white/90 backdrop-blur-md p-6 shadow-xl shadow-slate-200/20 text-left"
          id="victory-stats-card"
        >
          {/* Stat panel 1 */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/50 to-blue-50/30 border border-blue-100/40 relative">
            <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-primary" />
            <span className="font-mono text-[9px] font-black text-slate-400 tracking-wider">CV SCORE BOOST</span>
            <div className="flex items-baseline gap-2 mt-4 leading-none">
              <span className="font-display font-black text-2xl text-slate-800">91%</span>
              <span className="font-mono text-xs text-slate-400">from 62%</span>
            </div>
          </div>

          {/* Stat panel 2 */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/50 to-orange-50/30 border border-orange-100/40 relative">
            <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-orange-500" />
            <span className="font-mono text-[9px] font-black text-slate-400 tracking-wider">SIMULATOR TRIALS</span>
            <div className="flex items-baseline gap-2 mt-4 leading-none">
              <span className="font-display font-black text-2xl text-slate-800">18 Runs</span>
              <span className="font-mono text-xs text-slate-400">completed</span>
            </div>
          </div>

          {/* Stat panel 3 */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/50 to-teal-50/30 border border-teal-100/40 relative">
            <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-[9px] font-black text-slate-400 tracking-wider">CAMPAIGNS LOGGED</span>
            <div className="flex items-baseline gap-2 mt-4 leading-none">
              <span className="font-display font-black text-2xl text-slate-800">32 Quests</span>
              <span className="font-mono text-xs text-slate-400">deployed</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mx-auto mt-12 max-w-xl rounded-3xl border border-emerald-100 bg-emerald-50/50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-left"
          id="growth-redirect-card"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
              <Heart className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <h4 className="font-display font-extrabold text-sm text-slate-800">Embark on Lifelong Growth</h4>
              <p className="font-sans text-xs text-slate-500 mt-0.5">Your journey continues post-employment. Unlock executive mentoring training modules.</p>
            </div>
          </div>

          <button
            onClick={triggerGrowthPhase}
            className="group flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-white font-display text-xs font-bold px-5 py-3 transition-all hover:bg-slate-800 active:translate-y-0"
            id="growth-phase-trigger-btn"
          >
            <span>Climb Growth Track</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </section>
    </div>
  );
}
