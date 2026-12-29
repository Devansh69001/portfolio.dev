import { Check, Copy, ExternalLink, Github, Linkedin, Mail, Phone, Send } from "lucide-react";
import { isPlaceholderText } from "@shared/placeholders";
import { useState } from "react";
import type { PortfolioSettings, ProfileData, SectionVisibility, SocialLinkItem } from "@shared/types";
import { portfolioService } from "../../lib/appLayer.ts";
import { MagneticButton } from "./MagneticButton.tsx";

export function ContactAndFooterSection({
  profile,
  socialLinks,
  settings,
  visibility,
  onNavigateSection,
  onOpenAdmin,
}: {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  settings: PortfolioSettings;
  visibility: SectionVisibility;
  onNavigateSection: (id: string) => void;
  onOpenAdmin: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const visibleSocials = socialLinks.filter(
    (s) => s.isVisible && s.url && !s.url.includes("[") && s.platform !== "email",
  );

  const hasEmail = !isPlaceholderText(profile.email);
  const phoneHref = isPlaceholderText(profile.phone)
    ? null
    : `tel:${profile.phone.replace(/[^+0-9]/g, "")}`;

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    await navigator.clipboard.writeText(profile.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (websiteTrap.trim().length > 0) {
      setStatus("sent");
      return;
    }
    if (!name.trim() || !email.trim() || message.trim().length < 5) {
      setStatus("error");
      setErrorMsg("Please enter your name, a valid email address, and a message.");
      return;
    }
    setStatus("submitting");
    setErrorMsg("");
    try {
      await portfolioService.submitContact({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        websiteTrap,
      });
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Could not send message.");
    }
  };

  const navItems = [
    { id: "home", label: "Home", show: visibility.hero },
    { id: "about", label: "About", show: visibility.about },
    { id: "projects", label: "Projects", show: visibility.projects },
    { id: "research", label: "Research", show: true },
    { id: "achievements", label: "Achievements", show: visibility.achievements },
    { id: "journey", label: "Journey", show: visibility.experience },
    { id: "skills", label: "Skills", show: visibility.skills },
    { id: "certificates", label: "Certificates", show: visibility.certificates },
    { id: "events", label: "Events", show: true },
  ].filter((x) => x.show);

  return (
    <>
      <section
        id="contact"
        aria-label="Contact"
        className="relative overflow-hidden border-t border-[#F2F4F1]/12 py-16 sm:py-24"
      >
        <div
          aria-hidden="true"
          className="tech-dot-matrix pointer-events-none absolute inset-0 opacity-35"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            {/* Left Direct Channels */}
            <div className="bento-card flex flex-col justify-between rounded-2xl p-6 sm:p-8">
              <div>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
                  10 // CONTACT
                </span>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
                  {settings.contactHeading}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A4AAB0]">
                  {settings.contactMessage}
                </p>

                <div className="mt-6 space-y-3">
                  {phoneHref && (
                    <a
                      href={phoneHref}
                      aria-label={`Call ${profile.fullName} on ${profile.phone}`}
                      className="group flex min-h-16 items-center gap-4 rounded-xl border border-[#FFC928]/45 bg-[#151619] p-4 transition-colors hover:border-[#FFC928]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFC928] text-[#1C1D20]">
                        <Phone className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block text-xs text-[#A4AAB0]">Call to talk about a role or project</span>
                        <span className="block text-lg font-semibold text-[#F2F4F1] group-hover:text-[#FFC928]">
                          {profile.phone}
                        </span>
                      </span>
                    </a>
                  )}

                  {hasEmail && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F2F4F1]/12 bg-[#151619] p-4">
                      <a
                        href={`mailto:${profile.email}`}
                        className="flex min-w-0 items-center gap-4 text-sm text-[#F2F4F1] hover:text-[#FFC928]"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#23252A] text-[#FFC928]">
                          <Mail className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs text-[#A4AAB0]">Email</span>
                          <span className="block text-[13px] [overflow-wrap:anywhere] sm:text-sm">
                            {profile.email.split("@")[0]}
                            <wbr />@{profile.email.split("@")[1]}
                          </span>
                        </span>
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleCopyEmail()}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#F2F4F1]/15 bg-[#23252A] px-3 py-1.5 text-xs text-[#F2F4F1] hover:border-[#FFC928] hover:text-[#FFC928]"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-[#FFC928]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {visibleSocials.map((link) => {
                  const Icon =
                    link.platform === "github"
                      ? Github
                      : link.platform === "linkedin"
                        ? Linkedin
                        : ExternalLink;
                  return (
                    <MagneticButton
                      key={link.id}
                      href={link.url}
                      strength={0.18}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-2.5 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928]"
                    >
                      <Icon className="h-4 w-4 text-[#FFC928]" />
                      {link.label}
                      <ExternalLink className="h-3 w-3 text-[#A4AAB0]" />
                    </MagneticButton>
                  );
                })}
              </div>
            </div>

            {/* Right Validated Message Form */}
            <form
              onSubmit={handleSubmit}
              className="bento-card flex flex-col justify-between rounded-2xl p-6 sm:p-8"
            >
              <div className="hidden" aria-hidden="true">
                <label>
                  Company Website
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteTrap}
                    onChange={(e) => setWebsiteTrap(e.target.value)}
                  />
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="bento-contact-name"
                    className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]"
                  >
                    {settings.contactFormLabels.name}
                  </label>
                  <input
                    id="bento-contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-3 text-base text-[#F2F4F1] sm:text-sm placeholder-[#A4AAB0]/45 focus:border-[#FFC928] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bento-contact-email"
                    className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]"
                  >
                    {settings.contactFormLabels.email}
                  </label>
                  <input
                    id="bento-contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-3 text-base text-[#F2F4F1] sm:text-sm placeholder-[#A4AAB0]/45 focus:border-[#FFC928] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bento-contact-message"
                    className="mb-1.5 block font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]"
                  >
                    {settings.contactFormLabels.message}
                  </label>
                  <textarea
                    id="bento-contact-message"
                    rows={4}
                    required
                    minLength={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="What would you like to talk about?"
                    className="w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-3 text-base text-[#F2F4F1] sm:text-sm placeholder-[#A4AAB0]/45 focus:border-[#FFC928] focus:outline-none"
                  />
                </div>

                {status === "error" && (
                  <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {errorMsg}
                  </p>
                )}
                {status === "sent" && (
                  <p role="status" className="rounded-lg border border-[#FFC928]/50 bg-[#FFC928]/15 px-3 py-2 text-xs text-[#F2F4F1]">
                    Your message was sent. Thank you, I will reply by email.
                  </p>
                )}
              </div>

              <MagneticButton
                type="submit"
                disabled={status === "submitting"}
                strength={0.2}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFC928] px-5 py-3 font-display text-sm font-bold text-[#1C1D20] transition-colors hover:bg-[#F2F4F1] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {status === "submitting" ? "Sending..." : settings.contactFormLabels.submit}
              </MagneticButton>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#F2F4F1]/12 bg-[#151619] px-4 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-base font-semibold text-[#F2F4F1]">
              {profile.fullName}
            </p>
            <p className="mt-1 font-mono-tech text-[11px] text-[#A4AAB0]">
              {settings.footerText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-4">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection(item.id);
                  }}
                  className="py-1.5 font-mono-tech text-xs text-[#A4AAB0] transition-colors hover:text-[#FFC928]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="cursor-pointer py-1.5 font-mono-tech text-xs text-[#A4AAB0]/80 transition-colors hover:text-[#FFC928]"
            >
              Site login
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
