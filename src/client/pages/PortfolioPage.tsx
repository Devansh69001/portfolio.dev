import Lenis from "lenis";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { mediaUrl } from "@shared/placeholders";
import type { CertificateItem, ProjectItem } from "@shared/types";
import { AboutSection } from "../components/bento/AboutSection.tsx";
import { AchievementsSection } from "../components/bento/AchievementsSection.tsx";
import { BentoOverviewSection } from "../components/bento/BentoOverviewSection.tsx";
import { CertificateGallerySection } from "../components/bento/CertificateGallerySection.tsx";
import { ContactAndFooterSection } from "../components/bento/ContactAndFooterSection.tsx";
import { HeroSection } from "../components/bento/HeroSection.tsx";
import { JourneyTimelineSection } from "../components/bento/JourneyTimelineSection.tsx";
import { Navbar } from "../components/bento/Navbar.tsx";
import { useObjectWipe } from "../components/bento/ObjectWipeContext.tsx";
import { PageIntroOverlay } from "../components/bento/PageIntroOverlay.tsx";
import { ProjectDetailModal } from "../components/bento/ProjectDetailModal.tsx";
import { ProjectsSection } from "../components/bento/ProjectsSection.tsx";
import { ResearchSection } from "../components/bento/ResearchSection.tsx";
import { SkillsGridSection } from "../components/bento/SkillsGridSection.tsx";
import { usePortfolioData } from "../hooks/usePortfolioData.ts";
import { getEnrichedProjectMeta } from "../lib/projectMetadata.ts";

export function PortfolioPage() {
  const { data } = usePortfolioData();
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { triggerObjectWipe } = useObjectWipe();

  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);

  const selectedProject = slug
    ? data.projects.find((p) => p.slug === slug) ?? null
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
  }, [data.settings.sectionVisibility]);

  const navigateSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64 });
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
          code: `PRJ-${String((idx >= 0 ? idx : 0) + 1).padStart(2, "0")}`,
          category: meta.category,
          thumbnailUrl: mediaUrl(project.thumbnailKey),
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
        title: "Projects & Modular Bento",
        subtitle: "Returning to gallery overview",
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
          previewUrl: mediaUrl(cert.fileKey),
        },
        () => setSelectedCertificate(cert),
      );
    },
    [triggerObjectWipe],
  );

  const handleOpenAdmin = useCallback(
    (path = "/admin") => {
      triggerObjectWipe(
        {
          kind: "route",
          title: "Owner Studio CMS",
          subtitle: "Edit Profile, Portrait, Documents & Projects",
        },
        () => navigate(path),
      );
    },
    [navigate, triggerObjectWipe],
  );

  const vis = data.settings.sectionVisibility;

  return (
    <div className="bento-backdrop min-h-screen bg-[#1C1D20] text-[#F2F4F1]">
      <div className="canvas-texture-overlay" aria-hidden="true" />
      <PageIntroOverlay fullName={data.profile.fullName} />

      <Navbar
        name={data.profile.fullName}
        labels={data.settings.navLabels}
        visibility={vis}
        activeSection={activeSection}
        onNavigateSection={navigateSection}
        onOpenAdmin={() => handleOpenAdmin("/admin")}
      />

      <main>
        {vis.hero && (
          <HeroSection
            profile={data.profile}
            settings={data.settings}
            onExploreProjects={() => navigateSection("projects")}
            onJumpToResearch={() => navigateSection("research")}
          />
        )}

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
            onOpenAdminProfile={() => handleOpenAdmin("/admin/profile")}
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

        {vis.contact && (
          <ContactAndFooterSection
            profile={data.profile}
            socialLinks={data.socialLinks}
            settings={data.settings}
            visibility={vis}
            onNavigateSection={navigateSection}
            onOpenAdmin={() => handleOpenAdmin("/admin")}
          />
        )}
      </main>

      <ProjectDetailModal
        project={selectedProject}
        projects={data.projects}
        onSelectProject={handleSelectProject}
        onClose={handleCloseProject}
      />
    </div>
  );
}
