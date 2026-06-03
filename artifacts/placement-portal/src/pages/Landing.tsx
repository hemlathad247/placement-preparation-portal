import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useDarkMode } from "@/hooks/useDarkMode";
import {
  Brain, Code2, MessageSquare, ClipboardList, BookOpen,
  Trophy, ArrowRight, CheckCircle, Sun, Moon, TrendingUp,
  Users, Target, Zap
} from "lucide-react";

const features = [
  { icon: Brain, title: "Aptitude Practice", desc: "Quantitative, Logical Reasoning, and Verbal Ability with instant feedback and explanations." },
  { icon: Code2, title: "Coding Problems", desc: "Easy to Hard programming challenges with solutions and algorithmic explanations." },
  { icon: MessageSquare, title: "Interview Prep", desc: "HR and Technical interview questions with model answers and tips." },
  { icon: ClipboardList, title: "Mock Tests", desc: "Timed full-length mock tests that simulate real placement exam conditions." },
  { icon: BookOpen, title: "Study Materials", desc: "Notes, cheatsheets, and guides on all placement topics — organized and searchable." },
  { icon: Trophy, title: "Leaderboard", desc: "Track your rank against peers and stay motivated with competitive scoring." },
];

const stats = [
  { value: "1000+", label: "Practice Questions" },
  { value: "6", label: "Subject Areas" },
  { value: "Real-time", label: "Score Analytics" },
  { value: "Free", label: "Forever" },
];

export default function Landing() {
  const { dark, toggle } = useDarkMode();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <span className="text-xl font-bold text-primary tracking-tight">PrepPortal</span>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Link href="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Zap className="w-3.5 h-3.5" />
            Campus Placement Preparation
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-foreground mb-6 leading-tight">
            Prepare for Placements{" "}
            <span className="text-primary">Successfully</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            A focused, data-driven platform with aptitude tests, coding challenges, interview prep, and mock exams — everything you need to crack campus placements.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="gap-2 px-8">
                Start Preparing Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="px-8">
                Login to Dashboard
              </Button>
            </Link>
          </div>

          <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-bold text-primary">{value}</div>
                <div className="text-sm text-muted-foreground mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything you need to crack placements</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Six focused modules covering every aspect of campus recruitment — from aptitude to final interviews.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="group p-6 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-md transition-all duration-200"
              >
                <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-muted/30 border-y border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-4">How it works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Users, step: "01", title: "Create your account", desc: "Register with your college details and get instant access to all modules." },
              { icon: Target, step: "02", title: "Practice daily", desc: "Attempt aptitude, coding, and interview questions. Track your scores." },
              { icon: TrendingUp, step: "03", title: "Improve and rank", desc: "Analyze your performance, climb the leaderboard, and ace your interviews." },
            ].map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-4 relative">
                  <Icon className="w-6 h-6 text-primary" />
                  <span className="absolute -top-2 -right-2 text-xs font-bold text-primary bg-background border border-primary/30 rounded-full w-6 h-6 flex items-center justify-center">{step}</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to start your placement prep?</h2>
          <p className="text-muted-foreground mb-8">Join thousands of students preparing smarter, not harder.</p>
          <Link href="/register">
            <Button size="lg" className="gap-2 px-10">
              Create Free Account
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm font-bold text-primary">PrepPortal</span>
          <p className="text-sm text-muted-foreground">Placement Preparation Portal — built for engineers</p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/login"><span className="hover:text-foreground cursor-pointer">Login</span></Link>
            <Link href="/register"><span className="hover:text-foreground cursor-pointer">Register</span></Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
