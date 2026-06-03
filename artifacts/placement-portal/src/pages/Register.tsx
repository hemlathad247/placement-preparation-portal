import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useDarkMode } from "@/hooks/useDarkMode";
import { Sun, Moon, UserPlus, Eye, EyeOff } from "lucide-react";

export default function Register() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const { dark, toggle } = useDarkMode();
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", password: "", college: "", branch: "", graduationYear: ""
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        login(data.user as any, data.token);
        navigate("/dashboard");
      },
      onError: (err: any) => {
        setError(err?.response?.data?.error ?? err?.message ?? "Registration failed");
      },
    },
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    registerMutation.mutate({
      data: {
        name: form.name,
        email: form.email,
        password: form.password,
        college: form.college,
        branch: form.branch,
        graduationYear: form.graduationYear ? parseInt(form.graduationYear) : undefined,
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 py-4 flex items-center justify-between border-b border-border">
        <Link href="/">
          <span className="text-xl font-bold text-primary cursor-pointer">PrepPortal</span>
        </Link>
        <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
            <div className="mb-8 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <UserPlus className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-2xl font-bold">Create your account</h1>
              <p className="text-muted-foreground text-sm mt-1">Start your placement preparation journey</p>
            </div>

            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" placeholder="Rahul Sharma" value={form.name} onChange={set("name")} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" placeholder="you@college.edu" value={form.email} onChange={set("email")} required />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password * <span className="text-xs text-muted-foreground">(min 6 chars)</span></Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={set("password")}
                    required
                    className="pr-10"
                  />
                  <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="college">College</Label>
                <Input id="college" placeholder="IIT Bombay" value={form.college} onChange={set("college")} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="branch">Branch</Label>
                  <Input id="branch" placeholder="Computer Science" value={form.branch} onChange={set("branch")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="year">Graduation Year</Label>
                  <Input id="year" type="number" placeholder="2025" value={form.graduationYear} onChange={set("graduationYear")} min="2020" max="2030" />
                </div>
              </div>

              <Button type="submit" className="w-full mt-2" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
              Already have an account?{" "}
              <Link href="/login">
                <span className="text-primary hover:underline cursor-pointer font-medium">Login</span>
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
