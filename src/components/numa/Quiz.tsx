import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, GraduationCap, XCircle, RefreshCw } from "lucide-react";

const QUESTIONS = [
  {
    q: "Which memory access is faster on a NUMA system?",
    options: ["Remote access", "Local access", "Both are equal", "Depends on RAM brand"],
    answer: 1,
    explain: "Local memory is on the same node as the CPU, avoiding the slower interconnect.",
  },
  {
    q: "What does NUMA stand for?",
    options: ["Network Unified Memory Access", "Non-Uniform Memory Access", "New Unified Multi-Architecture", "Native User Memory Allocation"],
    answer: 1,
    explain: "Non-Uniform Memory Access — different memory regions have different latencies.",
  },
  {
    q: "What's the main downside of UMA at scale?",
    options: ["Too much memory", "Shared bus contention", "No CPU support", "Requires SSDs"],
    answer: 1,
    explain: "A single shared bus becomes a bottleneck as you add more CPUs.",
  },
];

export const Quiz = () => {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = QUESTIONS[i];

  const choose = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (i + 1 >= QUESTIONS.length) {
      setDone(true);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setI(0); setPicked(null); setScore(0); setDone(false);
  };

  return (
    <section className="py-20">
      <div className="container max-w-2xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass mb-4">
            <GraduationCap className="w-3.5 h-3.5 text-accent" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Validate</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-3">
            Quick <span className="text-gradient">knowledge check</span>
          </h2>
          <p className="text-muted-foreground">A 3-question quiz to lock in what you learned.</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 md:p-8">
          {!done ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs text-muted-foreground font-mono">
                  {i + 1} / {QUESTIONS.length}
                </span>
                <div className="flex-1 mx-4 h-1 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                    style={{ width: `${((i + (picked !== null ? 1 : 0)) / QUESTIONS.length) * 100}%` }} />
                </div>
                <span className="text-xs text-muted-foreground font-mono">Score {score}</span>
              </div>

              <h3 className="font-display text-xl font-semibold mb-5">{q.q}</h3>

              <div className="grid gap-2.5">
                {q.options.map((opt, idx) => {
                  const isPicked = picked === idx;
                  const isAnswer = idx === q.answer;
                  const reveal = picked !== null;
                  let cls = "border-border hover:border-primary/50 hover:bg-secondary/50";
                  if (reveal && isAnswer) cls = "border-local bg-local/10 text-foreground";
                  else if (reveal && isPicked && !isAnswer) cls = "border-remote bg-remote/10 text-foreground";
                  return (
                    <button
                      key={idx}
                      onClick={() => choose(idx)}
                      disabled={picked !== null}
                      className={`text-left p-4 rounded-xl border transition-all flex items-center justify-between ${cls}`}
                    >
                      <span>{opt}</span>
                      {reveal && isAnswer && <CheckCircle2 className="w-5 h-5 text-local" />}
                      {reveal && isPicked && !isAnswer && <XCircle className="w-5 h-5 text-remote" />}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="mt-5 glass rounded-xl p-4 text-sm animate-fade-in">
                  <p className="text-muted-foreground">{q.explain}</p>
                </div>
              )}

              {picked !== null && (
                <div className="mt-5 flex justify-end">
                  <Button variant="hero" onClick={next}>
                    {i + 1 >= QUESTIONS.length ? "See results" : "Next question"}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-6 animate-scale-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="font-display text-3xl font-bold mb-2">
                You scored <span className="text-gradient">{score}/{QUESTIONS.length}</span>
              </h3>
              <p className="text-muted-foreground mb-6">
                {score === QUESTIONS.length ? "Perfect — you've got NUMA down." : score >= 2 ? "Great job — almost there." : "Try again to lock it in."}
              </p>
              <Button variant="glass" onClick={restart} className="gap-2">
                <RefreshCw className="w-4 h-4" /> Retry quiz
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
