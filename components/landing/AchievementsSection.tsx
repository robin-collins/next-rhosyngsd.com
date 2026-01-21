"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Award, Trophy, Medal, FileCheck } from "lucide-react";

// Icon mapping - using Lucide icons as placeholders
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  calendar: Calendar,
  rosette: Award,
  trophy: Trophy,
  medal: Medal,
  certificate: FileCheck,
  star: Award,
  "shield-check": FileCheck,
};

// Default stats - will be replaced with PayloadCMS data
const defaultStats = [
  { icon: "calendar", number: 50, suffix: "+", label: "Years of Excellence" },
  { icon: "rosette", number: 90, suffix: "+", label: "Excellent Graded Dogs" },
  { icon: "trophy", number: 7, suffix: null, label: "National Class Winners" },
  { icon: "medal", number: 20, suffix: "+", label: "Australian Champions" },
  { icon: "certificate", number: 120, suffix: "+", label: "GSDC Certified" },
];

interface AchievementStat {
  icon: string;
  number: number;
  suffix: string | null;
  label: string;
}

interface AchievementsSectionProps {
  stats?: AchievementStat[];
}

// Counter animation hook
function useCounterAnimation(
  target: number,
  isVisible: boolean,
  duration: number = 2000,
): number {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isVisible || hasAnimated.current) return;

    hasAnimated.current = true;
    const step = target / (duration / 16); // ~60fps
    let current = 0;
    let rafId: number;

    function update() {
      current += step;
      if (current < target) {
        setCount(Math.floor(current));
        rafId = requestAnimationFrame(update);
      } else {
        setCount(target);
      }
    }

    rafId = requestAnimationFrame(update);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isVisible, target, duration]);

  return count;
}

// Individual counter component
function CounterCard({
  stat,
  index,
  isVisible,
}: {
  stat: AchievementStat;
  index: number;
  isVisible: boolean;
}) {
  const count = useCounterAnimation(stat.number, isVisible);
  const Icon = iconMap[stat.icon] || Award;

  return (
    <div
      className="achievement-card p-xl px-lg hover:border-gold/30 rounded border border-white/[0.08] bg-white/[0.03] text-center transition-all duration-400 hover:-translate-y-[5px] hover:bg-white/[0.06]"
      style={{
        animationDelay: `${(index + 1) * 0.1}s`,
      }}
    >
      <Icon className="achievement-card__icon mb-md text-gold mx-auto h-[50px] w-[50px] opacity-80" />
      <div className="achievement-card__number font-display mb-xs text-[clamp(2.5rem,4vw,3.5rem)] leading-none font-bold text-white">
        <span>{count}</span>
        {stat.suffix && (
          <span className="counter-suffix text-rhosyn-light">
            {stat.suffix}
          </span>
        )}
      </div>
      <div className="achievement-card__label text-[0.75rem] font-medium tracking-[0.1em] text-white/60 uppercase">
        {stat.label}
      </div>
    </div>
  );
}

export default function AchievementsSection({
  stats = defaultStats,
}: AchievementsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Intersection Observer for triggering counter animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="achievements py-3xl bg-gsd-charcoal relative overflow-hidden"
      id="achievements"
    >
      {/* Background pattern */}
      <div
        className="achievements__bg-pattern absolute inset-0"
        style={{
          background: `
            radial-gradient(circle at 10% 20%, rgba(178, 34, 52, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, rgba(212, 175, 55, 0.1) 0%, transparent 40%)
          `,
        }}
      />

      <div className="px-lg relative z-[2] container mx-auto">
        {/* Header */}
        <div className="achievements__header mb-2xl text-center">
          <span
            className="section-label text-gold justify-center"
            style={{ color: "var(--gold)" }}
          >
            Our Record
          </span>
          <h2 className="mb-md text-white">
            A Legacy of <span className="gold-shimmer">Championship</span>{" "}
            Excellence
          </h2>
          <p className="mx-auto max-w-[600px] text-white/70">
            Over five decades, Rhosyn has established an unparalleled record of
            breeding and showing success in Australian German Shepherd circles.
          </p>
        </div>

        {/* Achievement Grid */}
        <div className="achievements__grid gap-lg grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {stats.map((stat, index) => (
            <CounterCard
              key={stat.label}
              stat={stat}
              index={index}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
