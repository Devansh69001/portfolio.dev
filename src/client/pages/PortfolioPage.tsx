import Lenis from "lenis";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { DEFAULT_PLACEHOLDER_PORTFOLIO, thumbUrl } from "@shared/placeholders";
import type { CertificateItem, ProjectItem } from "@shared/types";
import { AboutSection } from "../components/bento/AboutSection.tsx";
import { AchievementsSection } from "../components/bento/AchievementsSection.tsx";
import { BentoOverviewSection } from "../components/bento/BentoOverviewSection.tsx";
import { CertificateGallerySection } from "../components/bento/CertificateGallerySection.tsx";
import { ContactAndFooterSection } from "../components/bento/ContactAndFooterSection.tsx";
import { EventsGallerySection } from "../components/bento/EventsGallerySection.tsx";
import { HeroSection } from "../components/bento/HeroSection.tsx";
import { JourneyTimelineSection } from "../components/bento/JourneyTimelineSection.tsx";
import { Navbar } from "../components/bento/Navbar.tsx";
import { useObjectWipe } from "../components/bento/ObjectWipeContext.tsx";
import { PageIntroOverlay } from "../components/bento/PageIntroOverlay.tsx";
import { ProjectDetailModal } from "../components/bento/ProjectDetailModal.tsx";
import { ProjectsSection } from "../components/bento/ProjectsSection.tsx";
import { ResearchSection } from "../components/bento/ResearchSection.tsx";
import { SkillsGridSection } from "../components/bento/SkillsGridSection.tsx";
import { IntroNarrationSection } from "../components/narration/IntroNarrationSection.tsx";
import { NarrationDock } from "../components/narration/NarrationDock.tsx";
import { usePortfolioData } from "../hooks/usePortfolioData.ts";
import { getEnrichedProjectMeta, RENAMED_PROJECT_SLUGS } from "../lib/projectMetadata.ts";
import { close as closeNarration, pauseUnless } from "../narration/player.ts";
import { getTrack, INTRODUCTION } from "../narration/tracks.ts";

export function PortfolioPage() {
  const { data, error, reload } = usePortfolioData();
  const hasData = data !== DEFAULT_PLACEHOLDER_PORTFOLIO;
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { triggerObjectWipe } = useObjectWipe();

  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);

  const selectedProject = slug
    ? data.projects.find((p) => p.slug === (RENAMED_PROJECT_SLUGS[slug] ?? slug)) ?? null
    : null;

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (selectedProject || selectedCertificate) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedProject, selectedCertificate]);

  // A project's dialog covers the small player, so only its own narration keeps running there.
  const openSlug = selectedProject?.slug;
  useEffect(() => {
    if (openSlug) pauseUnless(openSlug);
  }, [openSlug]);

  useEffect(() => closeNarration, []);

  // An unknown /projects/... address falls back to the home page.
  useEffect(() => {
    if (hasData && slug && !selectedProject) navigate("/", { replace: true });
  }, [hasData, navigate, selectedProject, slug]);

  useEffect(() => {
    if (!hasData) return;
    document.title = selectedProject
      ? `${selectedProject.title} | ${data.profile.fullName}`
      : data.settings.siteTitle;
  }, [data, hasData, selectedProject]);

  useEffect(() => {
    const ids = [
      "home",
      "about",
      "projects",
      "research",
      "achievements",
      "journey",
      "skills",
      "certificates",
      "events",
      "contact",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-32% 0px -48% 0px" },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [hasData, data.settings.sectionVisibility]);

  const navigateSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      // Rushing a phone past dozens of screens makes it draw all of them at once, so jump instead.
      const isFar = Math.abs(el.getBoundingClientRect().top) > window.innerHeight * 4;
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      lenisRef.current.scrollTo(el, { offset: -64, immediate: isFar && isTouch });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  // Object Wipe Transition for Projects (Projects as Objects)
  const handleSelectProject = useCallback(
    (project: ProjectItem) => {
      const idx = data.projects.findIndex((p) => p.id === project.id);
      const meta = getEnrichedProjectMeta(project);
      triggerObjectWipe(
        {
          kind: "project",
          title: project.title,
          code: String((idx >= 0 ? idx : 0) + 1).padStart(2, "0"),
          category: meta.category,
          thumbnailUrl: thumbUrl(project.thumbnailKey),
        },
        () => navigate(`/projects/${project.slug}`),
      );
    },
    [data.projects, navigate, triggerObjectWipe],
  );

  const handleCloseProject = useCallback(() => {
    triggerObjectWipe(
      {
        kind: "route",
        title: "Projects",
        subtitle: "Back to all projects",
      },
      () => navigate("/", { replace: true }),
    );
  }, [navigate, triggerObjectWipe]);

  // Object Wipe Transition for Certificates (Certificates as Objects)
  const handleSelectCertificate = useCallback(
    (cert: CertificateItem) => {
      triggerObjectWipe(
        {
          kind: "certificate",
          title: cert.name,
          issuer: cert.issuingOrg,
          date: cert.issueDate,
          isPdf: cert.fileMime === "application/pdf",
          previewUrl: thumbUrl(cert.fileKey),
        },
        () => setSelectedCertificate(cert),
      );
    },
    [triggerObjectWipe],
  );

  const handleOpenAdmin = useCallback(
    () => {
      triggerObjectWipe(
        {
          kind: "route",
          title: "Site login",
          subtitle: "Manage portfolio content",
        },
        () => navigate("/admin"),
      );
    },
    [navigate, triggerObjectWipe],
  );

  const handleOpenNarration = useCallback(
    (script: string) => {
      const project = data.projects.find((p) => p.slug === script);
      if (project) handleSelectProject(project);
      else navigateSection(script === INTRODUCTION ? "listen" : "projects");
    },
    [data.projects, handleSelectProject, navigateSection],
  );

  const introduction = getTrack(INTRODUCTION, "overview");
  const vis = data.settings.sectionVisibility;
  const prototype = data.projects.find((p) => p.slug === "ai-virtual-ceo-nceambt-2025");

  // Never show the "[NAME]" style defaults to a visitor while the content is loading.
  if (!hasData) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#1C1D20] px-6 text-center text-[#F2F4F1]">
        {error ? (
          <>
            <h1 className="font-display text-2xl font-bold">The portfolio could not load</h1>
            <p role="alert" className="max-w-sm text-sm text-[#A4AAB0]">
              The server did not respond. Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => void reload()}
              className="min-h-11 cursor-pointer rounded-xl bg-[#FFC928] px-5 text-sm font-bold text-[#1C1D20]"
            >
              Try again
            </button>
          </>
        ) : (
          <p role="status" className="text-sm text-[#A4AAB0]">
            Loading portfolio…
          </p>
        )}
      </main>
    );
  }

  return (
    <div className="bento-backdrop min-h-screen bg-[#1C1D20] text-[#F2F4F1]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-[#FFC928] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#1C1D20]"
      >
        Skip to content
      </a>
      <div className="canvas-texture-overlay" aria-hidden="true" />
      <PageIntroOverlay fullName={data.profile.fullName} />

      <Navbar
        name={data.profile.fullName}
        labels={data.settings.navLabels}
        visibility={vis}
        activeSection={activeSection}
        onNavigateSection={navigateSection}
      />

      <main id="main">
        {vis.hero && (
          <HeroSection
            profile={data.profile}
            settings={data.settings}
            onExploreProjects={() => navigateSection("projects")}
            onJumpToResearch={() => navigateSection("research")}
          />
        )}

        {introduction && <IntroNarrationSection track={introduction} />}

        <BentoOverviewSection
          profile={data.profile}
          socialLinks={data.socialLinks}
          projects={data.projects}
          skills={data.skills}
          achievements={data.achievements}
          certificates={data.certificates}
          onNavigateSection={navigateSection}
          onSelectProject={handleSelectProject}
        />

        {vis.about && (
          <AboutSection
            profile={data.profile}
            socialLinks={data.socialLinks}
            certificates={data.certificates}
            onInspectCertificate={handleSelectCertificate}
            onNavigateSection={navigateSection}
          />
        )}

        {vis.projects && (
          <ProjectsSection
            projects={data.projects}
            onSelectProject={handleSelectProject}
          />
        )}

        <ResearchSection
          certificates={data.certificates}
          onInspectDocument={handleSelectCertificate}
          onOpenPrototype={prototype ? () => handleSelectProject(prototype) : undefined}
        />

        {vis.achievements && (
          <AchievementsSection achievements={data.achievements} />
        )}

        {vis.experience && (
          <JourneyTimelineSection experiences={data.experiences} />
        )}

        {vis.skills && (
          <SkillsGridSection
            skills={data.skills}
            onNavigateSection={navigateSection}
          />
        )}

        {vis.certificates && (
          <CertificateGallerySection
            certificates={data.certificates}
            selectedCertificate={selectedCertificate}
            onSelectCertificate={handleSelectCertificate}
            onCloseCertificate={() => setSelectedCertificate(null)}
          />
        )}

        <EventsGallerySection />

        {vis.contact && (
          <ContactAndFooterSection
            profile={data.profile}
            socialLinks={data.socialLinks}
            settings={data.settings}
            visibility={vis}
            onNavigateSection={navigateSection}
            onOpenAdmin={handleOpenAdmin}
          />
        )}
      </main>

      <NarrationDock hidden={Boolean(selectedProject)} onOpen={handleOpenNarration} />

      <ProjectDetailModal
        project={selectedProject}
        projects={data.projects}
        onSelectProject={handleSelectProject}
        onClose={handleCloseProject}
      />
    </div>
  );
}
