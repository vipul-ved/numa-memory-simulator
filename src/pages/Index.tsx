import { useState } from "react";
import { Navbar } from "@/components/numa/Navbar";
import { Hero } from "@/components/numa/Hero";
import { LearnSection } from "@/components/numa/LearnSection";
import { Simulator } from "@/components/numa/Simulator";
import { Analysis } from "@/components/numa/Analysis";
import { AIExplainer } from "@/components/numa/AIExplainer";
import { RunHistory } from "@/components/numa/RunHistory";
import { Quiz } from "@/components/numa/Quiz";
import { Footer } from "@/components/numa/Footer";
import type { SimStats } from "@/components/numa/LiveStats";

const Index = () => {
  const [active, setActive] = useState("home");
  const [stats, setStats] = useState<SimStats>({
    total: 0, local: 0, remote: 0, avgLatency: 0, history: [],
  });
  const [nodeCount, setNodeCount] = useState(3);

  const scrollTo = (id: string) => {
    setActive(id);
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen">
      <Navbar onStart={() => scrollTo("simulator")} active={active} onNavigate={scrollTo} />
      <main>
        <section id="home">
          <Hero onStart={() => scrollTo("simulator")} onLearn={() => scrollTo("learn")} />
        </section>
        <LearnSection />
        <Simulator onStatsChange={setStats} onNodeCountChange={setNodeCount} />
        <Analysis stats={stats} />
        <AIExplainer stats={stats} nodeCount={nodeCount} />
        <RunHistory stats={stats} nodeCount={nodeCount} />
        <Quiz />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

