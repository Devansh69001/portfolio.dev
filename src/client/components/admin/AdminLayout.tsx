import {
  Award,
  Briefcase,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { adminService } from "../../lib/appLayer.ts";

interface AdminUser {
  id: string;
  email: string;
}

const NAV_ITEMS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/profile", label: "Profile & Photo", icon: UserRound, end: false },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban, end: false },
  { to: "/admin/certificates", label: "Certificates & Docs", icon: Award, end: false },
  { to: "/admin/skills", label: "Skills", icon: Sparkles, end: false },
  { to: "/admin/experience", label: "Experience & Honors", icon: Briefcase, end: false },
  { to: "/admin/messages", label: "Messages", icon: Mail, end: false },
  { to: "/admin/settings", label: "Portfolio Settings", icon: Settings, end: false },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await adminService.getMe();
        if (!cancelled) {
          setAdmin(data);
          setChecking(false);
        }
      } catch {
        try {
          const status = await adminService.getAuthStatus();
          if (!cancelled) {
            navigate(status.initialized ? "/admin/login" : "/admin/setup", { replace: true });
          }
        } catch {
          if (!cancelled) {
            navigate("/admin/login", { replace: true });
          }
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleLogout = async () => {
    await adminService.logout();
    navigate("/admin/login", { replace: true });
  };

  if (checking || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1C1D20] text-[#F2F4F1]">
        <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FFC928]">
          Verifying owner studio access...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F4F1] text-[#1C1D20]">
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-[#F2F4F1]/12 bg-[#1C1D20] px-4 py-3 text-[#F2F4F1] lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle admin menu"
            className="cursor-pointer rounded-lg border border-[#F2F4F1]/20 bg-[#23252A] p-2 text-[#F2F4F1]"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-display text-lg font-bold tracking-tight">
            Owner Studio <span className="text-[#FFC928]">CMS</span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F2F4F1]/20 bg-[#23252A] px-3 py-1.5 text-xs font-medium text-[#F2F4F1]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </header>

      <div className="flex min-h-[calc(100vh-56px)] lg:min-h-screen">
        {/* Left Sidebar — Deep Graphite + Sunshine Yellow */}
        <aside
          className={`${
            mobileNavOpen ? "fixed inset-y-0 left-0 z-40 flex w-72" : "hidden"
          } flex-col justify-between border-r border-[#F2F4F1]/12 bg-[#1C1D20] p-5 text-[#F2F4F1] lg:static lg:flex lg:w-68 lg:shrink-0`}
        >
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-[#F2F4F1]/12 pb-4">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FFC928]">
                  Profile Holder Workspace
                </p>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#F2F4F1]">
                  Owner Studio
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="cursor-pointer text-[#F2F4F1] lg:hidden"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all ${
                        isActive
                          ? "border-[#FFC928] bg-[#FFC928] font-semibold text-[#1C1D20] shadow-[3px_3px_0_rgba(242,244,241,0.18)]"
                          : "border-transparent text-[#F2F4F1]/85 hover:border-[#F2F4F1]/15 hover:bg-[#23252A] hover:text-[#F2F4F1]"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 space-y-3 border-t border-[#F2F4F1]/12 pt-4">
            <div className="rounded-xl border border-[#F2F4F1]/15 bg-[#23252A] px-3 py-2">
              <p className="font-mono-tech text-[10px] uppercase text-[#A4AAB0]">Signed in as</p>
              <p className="truncate text-xs font-medium text-[#F2F4F1]">{admin.email}</p>
            </div>

            <Link
              to="/"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F2F4F1]/20 bg-[#23252A] px-3 py-2 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Public Portfolio
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-3 py-2 text-xs font-medium text-[#A4AAB0] transition-colors hover:border-[#FFC928] hover:text-[#F2F4F1]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content — Soft Cloud White Workspace */}
        <main className="min-w-0 flex-1 bg-[#F2F4F1] p-4 text-[#1C1D20] sm:p-8 lg:p-10">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
