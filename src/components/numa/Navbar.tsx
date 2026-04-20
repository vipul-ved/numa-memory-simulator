import { Cpu, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  onStart: () => void;
  active: string;
  onNavigate: (id: string) => void;
}

const items = [
  { id: "home", label: "Home" },
  { id: "learn", label: "Learn" },
  { id: "simulator", label: "Simulator" },
  { id: "analysis", label: "Analysis" },
];

export const Navbar = ({ onStart, active, onNavigate }: NavbarProps) => {
  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-strong border-b border-border/40">
        <div className="container flex h-16 items-center justify-between">
          <button
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2 group"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent blur-md opacity-60 group-hover:opacity-100 transition-opacity" />
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Cpu className="w-5 h-5 text-primary-foreground" />
              </div>
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              NUMA <span className="text-gradient">Simulator</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {items.map((it) => (
              <button
                key={it.id}
                onClick={() => onNavigate(it.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  active === it.id
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                {it.label}
              </button>
            ))}
          </nav>

          <Button variant="hero" size="sm" onClick={onStart} className="gap-2">
            <Play className="w-4 h-4" />
            <span className="hidden sm:inline">Start Simulation</span>
            <span className="sm:hidden">Start</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
