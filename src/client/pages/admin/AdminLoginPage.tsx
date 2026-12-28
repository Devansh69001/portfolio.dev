import { ArrowLeft, KeyRound, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminService } from "../../lib/appLayer.ts";
import { MagneticButton } from "../../components/bento/MagneticButton.tsx";

export function AdminAuthPage({ mode }: { mode: "login" | "setup" }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const status = await adminService.getAuthStatus();
        if (status.authenticated) {
          navigate("/admin", { replace: true });
        } else if (!status.initialized && mode === "login") {
          navigate("/admin/setup", { replace: true });
        } else if (status.initialized && mode === "setup") {
          navigate("/admin/login", { replace: true });
        }
      } catch {
        // Ignore transient status fetch error
      }
    })();
  }, [mode, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (mode === "setup") {
        await adminService.setup({ email, password, setupToken });
      } else {
        await adminService.login({ email, password });
      }
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bento-backdrop tech-grid-pattern flex min-h-screen items-center justify-center bg-[#1C1D20] px-4 py-12 text-[#F2F4F1]">
      <div className="canvas-texture-overlay" aria-hidden="true" />
      <div className="bento-card relative z-10 w-full max-w-md rounded-2xl p-7 sm:p-8">
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FFC928]/45 bg-[#151619] text-[#FFC928]">
            {mode === "setup" ? <KeyRound className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </div>
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
              {mode === "setup" ? "First-Time Initialization" : "Restricted CMS"}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#F2F4F1]">
              {mode === "setup" ? "Create Owner Account" : "Owner Studio Sign In"}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-2.5 text-sm text-[#F2F4F1] placeholder-[#A4AAB0]/45 focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={mode === "setup" ? 10 : 8}
              autoComplete={mode === "setup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "setup" ? "At least 10 characters" : "Enter your password"}
              className="w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-2.5 text-sm text-[#F2F4F1] placeholder-[#A4AAB0]/45 focus:border-[#FFC928] focus:outline-none"
            />
          </div>

          {mode === "setup" && (
            <div>
              <label className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]">
                Server Setup Token
              </label>
              <input
                type="password"
                required
                value={setupToken}
                onChange={(e) => setSetupToken(e.target.value)}
                placeholder="ADMIN_SETUP_TOKEN from .dev.vars or Worker secret"
                className="w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-2.5 text-sm text-[#F2F4F1] placeholder-[#A4AAB0]/45 focus:border-[#FFC928] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <MagneticButton
            type="submit"
            disabled={submitting}
            strength={0.2}
            className="w-full cursor-pointer rounded-xl bg-[#FFC928] py-3 font-display text-sm font-bold text-[#1C1D20] transition-colors hover:bg-[#F2F4F1] disabled:opacity-50"
          >
            {submitting
              ? "Please wait..."
              : mode === "setup"
                ? "Initialize Owner Studio"
                : "Sign In to Owner Studio"}
          </MagneticButton>
        </form>

        <div className="mt-5 border-t border-[#F2F4F1]/12 pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#A4AAB0] hover:text-[#FFC928]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Public Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
