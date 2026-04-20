import { Cpu, Github, Heart } from "lucide-react";

export const Footer = () => (
  <footer className="border-t border-border/50 mt-20">
    <div className="container py-10 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Cpu className="w-4 h-4 text-primary" />
        <span className="font-display font-semibold text-foreground">NUMA Simulator</span>
        <span>· Built for learners and engineers</span>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>Crafted with</span>
        <Heart className="w-3 h-3 text-remote" />
        <span>for systems education</span>
      </div>
    </div>
  </footer>
);
