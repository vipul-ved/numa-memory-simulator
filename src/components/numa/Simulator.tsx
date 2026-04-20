import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Play, Pause, RotateCcw, Cpu, HardDrive, Info, Gauge } from "lucide-react";
import { LiveStats, type SimStats } from "./LiveStats";

type Access = {
  id: number;
  from: number;
  to: number;
  local: boolean;
  latency: number;
  block: number;
  t: number;
};

interface SimulatorProps {
  onAccess?: (a: Access) => void;
  onStatsChange?: (s: SimStats) => void;
  onNodeCountChange?: (n: number) => void;
}

const NODE_COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--local))", "hsl(220 90% 65%)", "hsl(40 95% 60%)"];

export const Simulator = ({ onAccess, onStatsChange, onNodeCountChange }: SimulatorProps) => {
  const [nodeCount, setNodeCount] = useState(3);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1.2); // requests per second
  const [stepMode, setStepMode] = useState(false);
  const [active, setActive] = useState<Access | null>(null);
  const [stats, setStats] = useState<SimStats>({
    total: 0, local: 0, remote: 0, avgLatency: 0, history: [],
  });
  const counter = useRef(0);

  // Geometry
  const size = 480;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 160;

  const nodes = useMemo(() => {
    return Array.from({ length: nodeCount }, (_, i) => {
      const a = (i / nodeCount) * Math.PI * 2 - Math.PI / 2;
      return {
        id: i,
        x: cx + radius * Math.cos(a),
        y: cy + radius * Math.sin(a),
        color: NODE_COLORS[i % NODE_COLORS.length],
      };
    });
  }, [nodeCount]);

  const generateAccess = (): Access => {
    const from = Math.floor(Math.random() * nodeCount);
    // 60% local, 40% remote — realistic-ish
    const localChance = Math.random() < 0.6;
    let to = from;
    if (!localChance && nodeCount > 1) {
      do { to = Math.floor(Math.random() * nodeCount); } while (to === from);
    }
    const local = to === from;
    const latency = local
      ? 10 + Math.random() * 15      // 10–25 ns
      : 80 + Math.random() * 120;    // 80–200 ns
    return {
      id: ++counter.current,
      from, to, local,
      latency: Math.round(latency),
      block: Math.floor(Math.random() * 4),
      t: Date.now(),
    };
  };

  const fireAccess = () => {
    const a = generateAccess();
    setActive(a);
    setStats((s) => {
      const total = s.total + 1;
      const local = s.local + (a.local ? 1 : 0);
      const remote = s.remote + (a.local ? 0 : 1);
      const avg = (s.avgLatency * s.total + a.latency) / total;
      const history = [...s.history, { i: total, latency: a.latency, local: a.local }].slice(-40);
      const next = { total, local, remote, avgLatency: avg, history };
      onStatsChange?.(next);
      return next;
    });
    onAccess?.(a);
    // clear after animation
    window.setTimeout(() => setActive((cur) => (cur?.id === a.id ? null : cur)), 1400);
  };

  useEffect(() => {
    if (!running || stepMode) return;
    const interval = window.setInterval(fireAccess, Math.max(200, 1500 / speed));
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, speed, nodeCount, stepMode]);

  const reset = () => {
    setRunning(false);
    setActive(null);
    counter.current = 0;
    const empty: SimStats = { total: 0, local: 0, remote: 0, avgLatency: 0, history: [] };
    setStats(empty);
    onStatsChange?.(empty);
  };

  return (
    <TooltipProvider>
      <section id="simulator" className="py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass mb-4">
              <Cpu className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Simulator</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Watch <span className="text-gradient">memory access</span> in motion
            </h2>
            <p className="text-muted-foreground">
              Each request animates between nodes. Green = local (fast). Red = remote (slow).
            </p>
          </div>

          <div className="grid lg:grid-cols-[1fr_320px] gap-6">
            {/* Visualization */}
            <div className="glass-strong rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-local" /> Local</span>
                  <span className="inline-flex items-center gap-1.5 ml-3"><span className="w-2 h-2 rounded-full bg-remote" /> Remote</span>
                </div>
                <div className="text-xs text-muted-foreground font-mono">
                  {nodeCount} nodes · {stats.total} requests
                </div>
              </div>

              <div className="relative aspect-square max-w-[520px] mx-auto">
                <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full">
                  {/* Inter-node lines (faint) */}
                  {nodes.map((n, i) =>
                    nodes.slice(i + 1).map((m) => (
                      <line key={`${n.id}-${m.id}`} x1={n.x} y1={n.y} x2={m.x} y2={m.y}
                        stroke="hsl(var(--border))" strokeWidth="1" opacity="0.5" strokeDasharray="3 4" />
                    ))
                  )}

                  {/* Active access animation */}
                  {active && (() => {
                    const f = nodes[active.from];
                    const t = nodes[active.to];
                    const color = active.local ? "hsl(var(--local))" : "hsl(var(--remote))";
                    if (active.local) {
                      // local self-access ring
                      return (
                        <g key={active.id}>
                          <circle cx={f.x} cy={f.y} r="50" fill="none" stroke={color} strokeWidth="2.5"
                            opacity="0.9" className="animate-pulse-glow" />
                        </g>
                      );
                    }
                    return (
                      <g key={active.id}>
                        <line x1={f.x} y1={f.y} x2={t.x} y2={t.y}
                          stroke={color} strokeWidth="3" className="animate-dash"
                          strokeLinecap="round" opacity="0.95" />
                        <circle r="6" fill={color}>
                          <animateMotion dur="1.2s" repeatCount="1"
                            path={`M${f.x},${f.y} L${t.x},${t.y}`} />
                        </circle>
                      </g>
                    );
                  })()}

                  {/* Nodes */}
                  {nodes.map((n) => {
                    const isFrom = active && active.from === n.id;
                    const isTo = active && active.to === n.id;
                    const highlight = isFrom || isTo;
                    return (
                      <g key={n.id}>
                        <circle cx={n.x} cy={n.y} r="44"
                          fill="hsl(var(--card))" stroke={n.color}
                          strokeWidth={highlight ? 3 : 1.5}
                          opacity="0.95"
                          style={{ filter: highlight ? `drop-shadow(0 0 12px ${n.color})` : undefined, transition: "all .25s" }}
                        />
                        {/* memory blocks around node */}
                        {Array.from({ length: 4 }).map((_, b) => {
                          const a = (b / 4) * Math.PI * 2 - Math.PI / 2;
                          const bx = n.x + 60 * Math.cos(a);
                          const by = n.y + 60 * Math.sin(a);
                          const lit = active && active.to === n.id && active.block === b;
                          return (
                            <rect key={b} x={bx - 6} y={by - 6} width="12" height="12" rx="2"
                              fill={lit ? (active!.local ? "hsl(var(--local))" : "hsl(var(--remote))") : "hsl(var(--muted))"}
                              stroke={n.color} strokeWidth="1" opacity={lit ? 1 : 0.7}
                              style={{ transition: "all .2s" }}
                            />
                          );
                        })}
                        <text x={n.x} y={n.y - 4} textAnchor="middle"
                          fill="hsl(var(--foreground))" fontSize="13" fontWeight="600" fontFamily="Space Grotesk">
                          Node {n.id + 1}
                        </text>
                        <text x={n.x} y={n.y + 12} textAnchor="middle"
                          fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="Inter">
                          CPU · MEM
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Step mode explanation */}
              {stepMode && active && (
                <div className="mt-4 glass rounded-xl p-4 text-sm animate-fade-in">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 w-2 h-2 rounded-full ${active.local ? "bg-local" : "bg-remote"}`} />
                    <div>
                      <div className="font-medium mb-1">
                        {active.local ? "Local access" : "Remote access"} · Node {active.from + 1}
                        {!active.local && <> → Node {active.to + 1}</>}
                      </div>
                      <p className="text-muted-foreground text-xs leading-relaxed">
                        CPU on Node {active.from + 1} requested memory block {active.block + 1} on Node {active.to + 1}.
                        {active.local
                          ? ` Local memory bus used — ~${active.latency} ns.`
                          : ` Crossed interconnect to remote node — ~${active.latency} ns (significantly slower).`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right panel */}
            <div className="space-y-4">
              <LiveStats stats={stats} />

              {/* Controls */}
              <div className="glass rounded-2xl p-5 space-y-5">
                <div className="flex items-center gap-2 text-sm font-display font-semibold">
                  <Gauge className="w-4 h-4 text-primary" />
                  Controls
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={running ? "secondary" : "hero"}
                    size="sm"
                    className="flex-1 gap-2"
                    onClick={() => setRunning((r) => !r)}
                  >
                    {running ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start</>}
                  </Button>
                  {stepMode && (
                    <Button variant="glass" size="sm" onClick={fireAccess}>
                      Step
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={reset} className="gap-2">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <Label className="text-muted-foreground">Speed</Label>
                    <span className="font-mono text-foreground">{speed.toFixed(1)}×</span>
                  </div>
                  <Slider min={0.3} max={4} step={0.1} value={[speed]} onValueChange={(v) => setSpeed(v[0])} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <Label className="text-muted-foreground flex items-center gap-1">
                      Nodes
                      <Tooltip>
                        <TooltipTrigger><Info className="w-3 h-3" /></TooltipTrigger>
                        <TooltipContent>More nodes → more potential remote hops</TooltipContent>
                      </Tooltip>
                    </Label>
                    <span className="font-mono">{nodeCount}</span>
                  </div>
                  <Slider min={2} max={5} step={1} value={[nodeCount]} onValueChange={(v) => { setNodeCount(v[0]); onNodeCountChange?.(v[0]); reset(); }} />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <Label htmlFor="step" className="text-xs flex items-center gap-1.5 cursor-pointer">
                    <HardDrive className="w-3.5 h-3.5" />
                    Step-by-step mode
                  </Label>
                  <Switch id="step" checked={stepMode} onCheckedChange={(v) => { setStepMode(v); setRunning(false); }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </TooltipProvider>
  );
};

export type { Access, SimStats };
