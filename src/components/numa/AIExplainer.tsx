import { useState } from "react";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { SimStats } from "./LiveStats";

interface AIExplainerProps {
  stats: SimStats;
  nodeCount: number;
}

// Tiny inline markdown renderer for **bold** and line breaks
const renderMarkdown = (text: string) => {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((p, j) => {
      if (p.startsWith("**") && p.endsWith("**")) {
        return <strong key={j} className="text-foreground">{p.slice(2, -2)}</strong>;
      }
      return <span key={j}>{p}</span>;
    });
    if (line.trim() === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-sm text-muted-foreground leading-relaxed mb-1.5">{parts}</p>;
  });
};

export const AIExplainer = ({ stats, nodeCount }: AIExplainerProps) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string>("");

  const explain = async () => {
    if (stats.total === 0) {
      toast.error("Run the simulator first to generate some data.");
      return;
    }
    setLoading(true);
    setAnalysis("");
    try {
      const { data, error } = await supabase.functions.invoke("explain-simulation", {
        body: { stats, nodeCount },
      });
      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        return;
      }
      setAnalysis(data?.analysis ?? "");
    } catch (e: any) {
      console.error(e);
      const msg = e?.message ?? "Failed to generate analysis";
      if (msg.includes("429")) toast.error("Too many requests. Try again shortly.");
      else if (msg.includes("402")) toast.error("AI credits exhausted. Add funds in workspace settings.");
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-10">
      <div className="container max-w-3xl">
        <div className="glass-strong rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gradient-to-br from-accent/30 to-primary/10 blur-3xl pointer-events-none" />

          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">AI Explainer</span>
                </div>
                <h3 className="font-display text-2xl md:text-3xl font-bold">
                  Personalized <span className="text-gradient">analysis</span> of your run
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Let AI interpret your simulation stats and suggest improvements.
                </p>
              </div>
              <Button
                variant="hero"
                onClick={explain}
                disabled={loading || stats.total === 0}
                className="gap-2"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing…</>
                ) : analysis ? (
                  <><RefreshCw className="w-4 h-4" /> Re-analyze</>
                ) : (
                  <><Sparkles className="w-4 h-4" /> Explain my results</>
                )}
              </Button>
            </div>

            {stats.total === 0 && !analysis && (
              <div className="rounded-xl border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
                Run the simulator above, then come back here for a personalized AI analysis.
              </div>
            )}

            {loading && (
              <div className="rounded-xl glass p-5 space-y-2 animate-pulse">
                <div className="h-3 w-1/3 rounded bg-secondary" />
                <div className="h-3 w-full rounded bg-secondary" />
                <div className="h-3 w-5/6 rounded bg-secondary" />
                <div className="h-3 w-4/6 rounded bg-secondary" />
              </div>
            )}

            {analysis && !loading && (
              <div className="rounded-xl glass p-5 animate-fade-in">
                {renderMarkdown(analysis)}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
