import { BookOpen, Cpu, GitCompareArrows, MapPin, Server } from "lucide-react";

const topics = [
  {
    icon: Cpu,
    title: "What is NUMA?",
    desc: "Non-Uniform Memory Access groups CPUs and memory into nodes. Each CPU accesses its own node's memory faster than another node's memory.",
    color: "from-primary/30 to-primary/5",
    iconColor: "text-primary",
  },
  {
    icon: GitCompareArrows,
    title: "NUMA vs UMA",
    desc: "In UMA, all CPUs share equal-latency memory through one bus. NUMA scales further by giving each CPU local memory and inter-node links.",
    color: "from-accent/30 to-accent/5",
    iconColor: "text-accent",
  },
  {
    icon: MapPin,
    title: "Memory Locality",
    desc: "Keeping data on the same node as the CPU using it (local access) reduces latency and avoids the slower interconnect (remote access).",
    color: "from-local/30 to-local/5",
    iconColor: "text-local",
  },
  {
    icon: Server,
    title: "Real-world Use",
    desc: "Modern multi-socket servers, databases (Postgres, MySQL), JVMs and HPC workloads tune thread + memory placement for NUMA awareness.",
    color: "from-remote/30 to-remote/5",
    iconColor: "text-remote",
  },
];

export const LearnSection = () => {
  return (
    <section id="learn" className="py-20">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass mb-4">
            <BookOpen className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Learn</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            The fundamentals, <span className="text-gradient">visualized</span>
          </h2>
          <p className="text-muted-foreground">
            Four bite-sized concepts that build your intuition before you launch the simulator.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {topics.map((t, i) => {
            const Icon = t.icon;
            return (
              <article
                key={t.title}
                className="glass rounded-2xl p-6 group hover:-translate-y-1 transition-all duration-300 hover:shadow-elegant relative overflow-hidden"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br ${t.color} blur-3xl opacity-60 group-hover:opacity-100 transition-opacity`} />
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl glass flex items-center justify-center mb-5">
                    <Icon className={`w-6 h-6 ${t.iconColor}`} />
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-2">{t.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{t.desc}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
