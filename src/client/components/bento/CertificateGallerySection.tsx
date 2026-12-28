import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, ExternalLink, FileCheck2, FileText, ShieldCheck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { isPlaceholderText, mediaUrl } from "@shared/placeholders";
import type { CertificateItem } from "@shared/types";
import { categorizeCertificate, type CertificateCategory } from "../../lib/projectMetadata.ts";
import { MagneticButton } from "./MagneticButton.tsx";

const CERT_CATEGORIES: CertificateCategory[] = [
  "All",
  "Awards & Research",
  "ML & Data Science",
  "Cloud & Serverless",
  "Web & Tools",
];

export function CertificatePreviewModal({
  certificate,
  onClose,
}: {
  certificate: CertificateItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!certificate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [certificate, onClose]);

  const fileUrl = certificate ? mediaUrl(certificate.fileKey) : null;
  const isPdf = certificate?.fileMime === "application/pdf";
  const hasVerifyUrl =
    Boolean(certificate?.credentialUrl) && !isPlaceholderText(certificate?.credentialUrl);

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={certificate.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151619]/90 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl border border-[#F2F4F1]/18 bg-[#23252A] p-6 shadow-2xl"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#F2F4F1]/12 pb-4">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                  {certificate.issuingOrg} • {certificate.issueDate}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#F2F4F1] sm:text-2xl">
                  {certificate.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {fileUrl && (
                  <MagneticButton
                    href={fileUrl}
                    strength={0.18}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2F4F1]/20 bg-[#151619] px-3 py-2 text-xs font-medium text-[#F2F4F1] hover:border-[#FFC928] hover:text-[#FFC928]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open File
                  </MagneticButton>
                )}
                {hasVerifyUrl && (
                  <MagneticButton
                    href={certificate.credentialUrl}
                    strength={0.18}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FFC928]/60 bg-[#FFC928]/15 px-3 py-2 text-xs font-medium text-[#FFC928]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verify
                  </MagneticButton>
                )}
                <MagneticButton
                  onClick={onClose}
                  ariaLabel="Close certificate preview"
                  strength={0.18}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#A4AAB0] hover:border-[#FFC928] hover:text-[#F2F4F1]"
                >
                  <X className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>

            {certificate.description && (
              <p className="mb-4 text-sm leading-relaxed text-[#A4AAB0]">
                {certificate.description}
              </p>
            )}

            {fileUrl ? (
              isPdf ? (
                <iframe
                  src={fileUrl}
                  title={certificate.name}
                  className="h-[62vh] w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619]"
                />
              ) : (
                <img
                  src={fileUrl}
                  alt={certificate.name}
                  className="mx-auto max-h-[65vh] rounded-xl border border-[#F2F4F1]/15 bg-[#F2F4F1] object-contain"
                />
              )
            ) : (
              <div className="tech-dot-matrix flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#F2F4F1]/20 bg-[#151619] p-6 text-center">
                <FileText className="h-8 w-8 text-[#FFC928]" />
                <p className="mt-2 font-mono-tech text-xs text-[#A4AAB0]">
                  Verified metadata record archived (attach redacted copy in Admin CMS when ready)
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CertificateGallerySection({
  certificates,
  selectedCertificate,
  onSelectCertificate,
  onCloseCertificate,
}: {
  certificates: CertificateItem[];
  selectedCertificate: CertificateItem | null;
  onSelectCertificate: (cert: CertificateItem) => void;
  onCloseCertificate: () => void;
}) {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState<CertificateCategory>("All");

  const filtered = useMemo(
    () =>
      category === "All"
        ? certificates
        : certificates.filter((c) => categorizeCertificate(c) === category),
    [certificates, category],
  );

  return (
    <section
      id="certificates"
      aria-label="Certificates and Learning Archive"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            08 // CREDENTIALS &amp; TRAINING ARCHIVE
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Certificates &amp; Learning Archive
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A4AAB0]">
            Deduplicated award records, conference presentation proof, and training certifications
            opening with Certificate Object Wipe transitions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CERT_CATEGORIES.map((cat) => (
            <MagneticButton
              key={cat}
              onClick={() => setCategory(cat)}
              strength={0.14}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                category === cat
                  ? "border-[#FFC928] bg-[#FFC928] font-semibold text-[#1C1D20]"
                  : "border-[#F2F4F1]/15 bg-[#23252A] text-[#A4AAB0] hover:border-[#FFC928]/60 hover:text-[#F2F4F1]"
              }`}
            >
              {cat}
            </MagneticButton>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((cert, idx) => {
          const fileUrl = mediaUrl(cert.fileKey);
          const isPdf = cert.fileMime === "application/pdf";
          const domain = categorizeCertificate(cert);
          const hasVerify = Boolean(cert.credentialUrl) && !isPlaceholderText(cert.credentialUrl);

          return (
            <motion.article
              key={cert.id}
              initial={reduced ? false : { opacity: 0.45, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.42, delay: Math.min(idx * 0.04, 0.2) }}
              whileHover={reduced ? undefined : { y: -3 }}
              className="bento-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                    {domain}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#A4AAB0]">
                    {cert.issueDate}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCertificate(cert)}
                  className="mb-4 flex aspect-[16/9] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[#F2F4F1]/12 bg-[#151619] transition-colors hover:border-[#FFC928]"
                >
                  {fileUrl && !isPdf ? (
                    <img
                      src={fileUrl}
                      alt={cert.name}
                      loading="lazy"
                      className="h-full w-full bg-[#F2F4F1] object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : fileUrl && isPdf ? (
                    <div className="flex flex-col items-center gap-2 text-[#F2F4F1]">
                      <FileCheck2 className="h-8 w-8 text-[#FFC928]" />
                      <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#FFC928]">
                        Inspect Verified PDF
                      </span>
                    </div>
                  ) : (
                    <div className="tech-dot-matrix flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center">
                      <Award className="h-6 w-6 text-[#A4AAB0]" />
                      <span className="font-mono-tech text-[10px] text-[#A4AAB0]">
                        Archive Record
                      </span>
                    </div>
                  )}
                </button>

                <h3 className="font-display text-lg font-semibold leading-snug text-[#F2F4F1]">
                  {cert.name}
                </h3>
                <p className="mt-1 font-mono-tech text-xs text-[#A4AAB0]">{cert.issuingOrg}</p>
                {cert.description && (
                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#A4AAB0]">
                    {cert.description}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#F2F4F1]/12 pt-3">
                <MagneticButton
                  onClick={() => onSelectCertificate(cert)}
                  strength={0.16}
                  className="cursor-pointer font-mono-tech text-[11px] font-medium text-[#F2F4F1] hover:text-[#FFC928]"
                >
                  {fileUrl ? "Expand Preview ↗" : "Details ↗"}
                </MagneticButton>
                {hasVerify && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#FFC928] hover:underline"
                  >
                    Verify <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>

      <CertificatePreviewModal
        certificate={selectedCertificate}
        onClose={onCloseCertificate}
      />
    </section>
  );
}
