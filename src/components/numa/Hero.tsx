import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

interface HeroProps {
  onStart: () => void;
  onLearn: () => void;
}

export const Hero = ({ onStart, onLearn }: HeroProps) => {
  // Random floating nodes
  const nodes = Array.from({ length: 8 }, (_, i) => ({
    cx: 10 + (i * 11) + (i % 2 === 0 ? 5 : 0),
    cy: 20 + ((i * 31) % 60),
    r: 4 + (i % 3),
    delay: i * 0.4,
  }));

  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      {/* Animated background nodes */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40" preserveAspectRatio="none" viewBox="0 0 100 100">
        {nodes.map((n, i) => (
          <g key={i}>
            {nodes.slice(i + 1).map((m, j) => (
              <line
                key={j}
                x1={n.cx} y1={n.cy} x2={m.cx} y2={m.cy}
                stroke="hsl(var(--primary))" strokeWidth="0.08" opacity="0.3"
              />
            ))}
          </g>
        ))}
        {nodes.map((n, i) => (
          <circle
            key={`c-${i}`}
            cx={n.cx} cy={n.cy} r={n.r * 0.3}
            fill="hsl(var(--primary))"
            className="animate-float"
            style={{ animationDelay: `${n.delay}s`, transformOrigin: `${n.cx}% ${n.cy}%` }}
          />
        ))}
      </svg>

      <div className="container relative z-10 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm text-muted-foreground">Interactive learning + live simulation</span>
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
          Visualize Memory <br />
          <span className="text-gradient">Like Never Before</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-in">
          Understand NUMA architecture with interactive simulations. Watch local and remote
          memory accesses unfold in real time across multi-node systems.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-in">
          <Button size="lg" variant="hero" onClick={onLearn} className="gap-2">
            Start Learning <ArrowRight className="w-4 h-4" />
          </Button>
          <Button size="lg" variant="glass" onClick={onStart}>
            Try Simulator
          </Button>
        </div>

        {/* stat row */}
        <div className="grid grid-cols-3 gap-4 mt-16 max-w-2xl mx-auto">
          {[
            { v: "5×", l: "Faster local access" },
            { v: "Real-time", l: "Visualization" },
            { v: "Interactive", l: "Quizzes" },
          ].map((s) => (
            <div key={s.l} className="glass rounded-2xl p-5">
              <div className="text-2xl md:text-3xl font-display font-bold text-gradient">{s.v}</div>
              <div className="text-xs md:text-sm text-muted-foreground mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
