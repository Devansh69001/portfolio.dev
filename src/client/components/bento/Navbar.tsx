import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { NavLabels, SectionVisibility } from "@shared/types";

interface NavbarProps {
  name: string;
  labels: NavLabels;
  visibility: SectionVisibility;
  activeSection: string;
  onNavigateSection: (id: string) => void;
}

export function Navbar({
  name,
  labels,
  visibility,
  activeSection,
  onNavigateSection,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const items: Array<{ id: string; label: string; visible: boolean }> = [
    { id: "home", label: labels.home === "[HOME]" ? "Home" : labels.home, visible: visibility.hero },
    { id: "about", label: labels.about === "[ABOUT]" ? "About" : labels.about, visible: visibility.about },
    { id: "projects", label: labels.projects === "[PROJECTS]" ? "Projects" : labels.projects, visible: visibility.projects },
    { id: "research", label: "Research", visible: true },
    { id: "achievements", label: "Achievements", visible: visibility.achievements },
    {
      id: "journey",
      label:
        labels.experience === "[EXPERIENCE]" || labels.experience === "Chronicle"
          ? "Journey"
          : labels.experience,
      visible: visibility.experience,
    },
    { id: "skills", label: labels.skills === "[SKILLS]" ? "Skills" : labels.skills, visible: visibility.skills },
    { id: "certificates", label: "Certificates", visible: visibility.certificates },
    { id: "events", label: "Events", visible: true },
    { id: "contact", label: labels.contact === "[CONTACT]" ? "Contact" : labels.contact, visible: visibility.contact },
  ].filter((item) => item.visible);

  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "DG";

  const handleSelect = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#F2F4F1]/12 bg-[#1C1D20]/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleSelect("home");
          }}
          className="group flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F2F4F1]/20 bg-[#23252A] font-mono-tech text-xs font-semibold tracking-wider text-[#F2F4F1] transition-colors group-hover:border-[#FFC928] group-hover:bg-[#FFC928] group-hover:text-[#1C1D20]">
            {initials}
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-tight text-[#F2F4F1] sm:inline">
            {name}
          </span>
        </a>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-0.5 xl:flex">
          {items.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item.id);
                  }}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative block rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                    isActive ? "text-[#1C1D20]" : "text-[#A4AAB0] hover:text-[#F2F4F1]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-bento-nav"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-[#FFC928]"
                    />
                  )}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#23252A] text-[#F2F4F1] xl:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Thin Animated Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[#FFC928] via-[#F2F4F1] to-[#FFC928]"
      />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-b border-[#F2F4F1]/15 bg-[#1C1D20]/96 backdrop-blur-lg xl:hidden"
          >
            <ul className="grid grid-cols-2 gap-2 px-4 py-4">
              {items.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelect(item.id);
                      }}
                      className={`block rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                        isActive
                          ? "border-[#FFC928] bg-[#FFC928] text-[#1C1D20]"
                          : "border-[#F2F4F1]/12 bg-[#23252A] text-[#F2F4F1]"
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
