import {
  Activity,
  Award,
  Briefcase,
  FolderKanban,
  Mail,
  Settings,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { AdminOverviewPayload } from "@shared/types";
import { adminService, type LayerHealthStatus, portfolioService } from "../../lib/appLayer.ts";

export function OverviewPage() {
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [health, setHealth] = useState<LayerHealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [ov, hl] = await Promise.all([
          adminService.getOverview(),
          portfolioService.getHealth().catch(() => null),
        ]);
        setOverview(ov);
        setHealth(hl);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <p className="font-hand text-3xl text-[#525760]">Loading studio overview...</p>;
  }

  if (!overview) {
    return <p className="text-sm text-red-800">Unable to load dashboard overview.</p>;
  }

  const statCards = [
    {
      label: "Total Projects",
      value: overview.counts.projects,
      sub: `${overview.counts.publishedProjects} published`,
      icon: FolderKanban,
      to: "/admin/projects",
    },
    {
      label: "Certificates",
      value: overview.counts.certificates,
      sub: "Credential archive",
      icon: Award,
      to: "/admin/certificates",
    },
    {
      label: "Skills",
      value: overview.counts.skills,
      sub: "Floating balloons",
      icon: Sparkles,
      to: "/admin/skills",
    },
    {
      label: "Achievements",
      value: overview.counts.achievements,
      sub: `${overview.counts.experiences} experience logs`,
      icon: Trophy,
      to: "/admin/experience",
    },
  ];

  const quickLinks = [
    { label: "Edit Profile & Links", desc: "Photo, bio, socials, resume", to: "/admin/profile", icon: UserRound },
    { label: "Manage Projects", desc: "TV showcase & gallery items", to: "/admin/projects", icon: FolderKanban },
    { label: "Manage Certificates", desc: "Upload PDFs or images", to: "/admin/certificates", icon: Award },
    { label: "Experience & Honors", desc: "Timeline & milestones", to: "/admin/experience", icon: Briefcase },
    { label: "Messages Inbox", desc: `${overview.counts.unreadMessages} unread notes`, to: "/admin/messages", icon: Mail },
    { label: "Portfolio Settings", desc: "Visibility, title & theme", to: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-tag text-xs uppercase tracking-widest text-[#525760]">
            Dashboard Overview
          </p>
          <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">
            Your Portfolio Control Desk
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-3.5 py-2 font-mono-tag text-[11px] text-[#1C1D20]">
          <Activity className="h-3.5 w-3.5" />
          <span>Worker: {health?.layers.worker ?? "checking"}</span>
          <span>• D1: {health?.layers.d1 ?? "checking"}</span>
          <span>• R2: {health?.layers.r2 ?? "checking"}</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-2xl border-2 border-[#1C1D20] bg-[#E6E9E4] p-5 shadow-[4px_5px_0_#FFC928] transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-sketch text-base text-[#525760]">{card.label}</span>
                <Icon className="h-5 w-5 text-[#1C1D20]" />
              </div>
              <p className="mt-2 font-hand text-5xl font-bold text-[#1C1D20]">{card.value}</p>
              <p className="mt-1 font-mono-tag text-xs text-[#525760]">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Profile Completion & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[4px_5px_0_#D1D5CE]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-hand text-3xl font-bold text-[#1C1D20]">
              Profile Completion
            </h3>
            <span className="sketch-pill bg-[#FFC928] px-3 py-1 font-mono-tag text-xs font-semibold">
              {overview.profileCompletion.percentage}%
            </span>
          </div>

          <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#1C1D20] bg-[#E6E9E4]">
            <div
              className="h-full bg-[#1C1D20] transition-all duration-500"
              style={{ width: `${overview.profileCompletion.percentage}%` }}
            />
          </div>

          {overview.profileCompletion.missingFields.length > 0 ? (
            <div className="mt-4">
              <p className="text-xs font-medium text-[#525760]">
                Still showing blank placeholders:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {overview.profileCompletion.missingFields.map((field) => (
                  <span
                    key={field}
                    className="rounded-md border border-dashed border-[#525760] bg-[#E6E9E4] px-2.5 py-0.5 font-mono-tag text-[11px] text-[#1C1D20]"
                  >
                    {field}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#1C1D20]">
              All core profile placeholders have been customized!
            </p>
          )}

          <Link
            to="/admin/profile"
            className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-[#1C1D20] bg-[#1C1D20] px-4 py-2 text-xs font-medium text-[#F2F4F1]"
          >
            <UserRound className="h-3.5 w-3.5" />
            Open Edit Profile
          </Link>
        </div>

        {/* Recent Updates */}
        <div className="rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[4px_5px_0_#D1D5CE]">
          <h3 className="font-hand text-3xl font-bold text-[#1C1D20]">Recent Content Updates</h3>
          <div className="mt-4 space-y-2.5">
            {overview.recentUpdates.length === 0 ? (
              <p className="text-sm text-[#525760]">No recent edits logged yet.</p>
            ) : (
              overview.recentUpdates.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#D1D5CE] bg-[#E6E9E4]/60 px-3.5 py-2.5 text-sm"
                >
                  <span className="font-medium text-[#1C1D20]">{item.summary}</span>
                  <span className="shrink-0 font-mono-tag text-[11px] text-[#525760]">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Access */}
      <div>
        <h3 className="mb-3 font-hand text-3xl font-bold text-[#1C1D20]">Quick Access</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-start gap-3.5 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-4 shadow-[3px_4px_0_#FFC928] transition-colors hover:bg-[#E6E9E4]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1C1D20] bg-[#E6E9E4]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-hand text-2xl font-bold leading-none text-[#1C1D20]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs text-[#525760]">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
