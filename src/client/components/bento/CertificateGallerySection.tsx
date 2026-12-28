import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, Download, ExternalLink, FileText, Maximize2, ShieldCheck, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { isPlaceholderText, isStaticAssetKey, mediaUrl, thumbUrl } from "@shared/placeholders";
import type { CertificateItem } from "@shared/types";
import { useModalDialog } from "../../hooks/useModalDialog.ts";
import {
  categorizeCertificate,
  CERTIFICATE_CATEGORIES,
  type CertificateCategory,
} from "../../lib/projectMetadata.ts";
import { Lightbox } from "./Lightbox.tsx";
import { MagneticButton } from "./MagneticButton.tsx";

function hasVerifyLink(cert: CertificateItem | null): boolean {
  return Boolean(cert?.credentialUrl) && !isPlaceholderText(cert?.credentialUrl);
}

function downloadName(cert: CertificateItem): string {
  const base = cert.name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  // R2 uploads keep the name the server sends; static files need a readable one.
  return isStaticAssetKey(cert.fileKey) ? `devansh-gupta-${base}.webp` : "";
}

const ACTION =
  "inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#F2F4F1]/20 bg-[#151619] px-3 py-2 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]";

export function CertificatePreviewModal({
  certificate,
  onClose,
}: {
  certificate: CertificateItem | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [fullSize, setFullSize] = useState(false);
  useModalDialog(ref, Boolean(certificate), onClose);

  const fileUrl = certificate ? mediaUrl(certificate.fileKey) : null;
  const isPdf = certificate?.fileMime === "application/pdf";

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={certificate.name}
          tabIndex={-1}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151619]/90 p-3 outline-none backdrop-blur-md sm:p-4"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[94vh] w-full max-w-4xl overflow-auto rounded-2xl border border-[#F2F4F1]/18 bg-[#23252A] p-4 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#FFC928]">
                  {categorizeCertificate(certificate)} • {certificate.issueDate}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#F2F4F1] sm:text-2xl">
                  {certificate.name}
                </h3>
                <p className="mt-1 text-sm text-[#A4AAB0]">{certificate.issuingOrg}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificate"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#F2F4F1] hover:border-[#FFC928]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {certificate.description && (
              <p className="mt-3 text-sm leading-relaxed text-[#A4AAB0]">
                {certificate.description}
              </p>
            )}

            <div className="my-4 flex flex-wrap gap-2">
              {fileUrl && !isPdf && (
                <button
                  type="button"
                  onClick={() => setFullSize(true)}
                  className={`${ACTION} cursor-pointer`}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  View full size
                </button>
              )}
              {fileUrl && isPdf && (
                <a href={fileUrl} target="_blank" rel="noreferrer" className={ACTION}>
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open PDF
                </a>
              )}
              {fileUrl && (
                <a href={fileUrl} download={downloadName(certificate)} className={ACTION}>
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              )}
              {hasVerifyLink(certificate) && (
                <a
                  href={certificate.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#FFC928]/60 bg-[#FFC928]/15 px-3 py-2 text-xs font-medium text-[#FFC928]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verify with issuer
                </a>
              )}
            </div>

            {fileUrl && isPdf && (
              <iframe
                src={fileUrl}
                title={certificate.name}
                className="h-[62vh] w-full rounded-xl border border-[#F2F4F1]/15 bg-[#151619]"
              />
            )}
            {fileUrl && !isPdf && (
              <img
                src={fileUrl}
                alt={`${certificate.name}, issued by ${certificate.issuingOrg}`}
                onClick={() => setFullSize(true)}
                className="mx-auto max-h-[62vh] max-w-full cursor-zoom-in rounded-xl border border-[#F2F4F1]/15 bg-[#F2F4F1] object-contain"
              />
            )}
            {!fileUrl && (
              <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#F2F4F1]/20 bg-[#151619] p-6 text-center">
                <FileText className="h-8 w-8 text-[#FFC928]" />
                <p className="mt-2 text-sm text-[#A4AAB0]">No image has been added for this certificate.</p>
              </div>
            )}
          </motion.div>

          {fullSize && fileUrl && (
            <div onClick={(e) => e.stopPropagation()}>
              <Lightbox
                images={[{ src: fileUrl, alt: certificate.name, caption: certificate.name }]}
                index={0}
                onChange={() => {}}
                onClose={() => setFullSize(false)}
              />
            </div>
          )}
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
  const [category, setCategory] = useState<CertificateCategory | "All">("All");

  const withCategory = useMemo(
    () => certificates.map((cert) => ({ cert, category: categorizeCertificate(cert) })),
    [certificates],
  );
  const tabs = useMemo(
    () => [
      { name: "All" as const, count: withCategory.length },
      ...CERTIFICATE_CATEGORIES.map((name) => ({
        name,
        count: withCategory.filter((entry) => entry.category === name).length,
      })).filter((tab) => tab.count > 0),
    ],
    [withCategory],
  );
  const filtered =
    category === "All" ? withCategory : withCategory.filter((entry) => entry.category === category);

  return (
    <section
      id="certificates"
      aria-label="Certificates"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            08 // CERTIFICATIONS
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Certificates
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A4AAB0]">
            Awards, courses and workshops. Select one to read it full size, download it or check it
            with the issuer.
          </p>
        </div>

        <div role="group" aria-label="Filter certificates by category" className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              type="button"
              aria-pressed={category === tab.name}
              onClick={() => setCategory(tab.name)}
              className={`min-h-10 cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                category === tab.name
                  ? "border-[#FFC928] bg-[#FFC928] font-semibold text-[#1C1D20]"
                  : "border-[#F2F4F1]/15 bg-[#23252A] text-[#A4AAB0] hover:border-[#FFC928]/60 hover:text-[#F2F4F1]"
              }`}
            >
              {tab.name} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(({ cert, category: certCategory }, idx) => {
          const isPdf = cert.fileMime === "application/pdf";
          const preview = isPdf ? null : thumbUrl(cert.fileKey);

          return (
            <motion.article
              key={cert.id}
              initial={reduced ? false : { opacity: 0.45, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.42, delay: Math.min(idx * 0.04, 0.2) }}
              className="bento-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <button
                  type="button"
                  aria-label={`Open certificate: ${cert.name}`}
                  onClick={() => onSelectCertificate(cert)}
                  className={`mb-4 flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[#F2F4F1]/12 p-2 transition-colors hover:border-[#FFC928] ${
                    preview ? "bg-[#D9DCD7]" : "bg-[#151619]"
                  }`}
                >
                  {preview ? (
                    <img
                      src={preview}
                      alt=""
                      loading="lazy"
                      className="max-h-full max-w-full object-contain shadow-md"
                    />
                  ) : (
                    <span className="flex flex-col items-center gap-2 text-xs text-[#A4AAB0]">
                      {isPdf ? (
                        <FileText className="h-8 w-8 text-[#FFC928]" />
                      ) : (
                        <Award className="h-8 w-8 text-[#A4AAB0]" />
                      )}
                      {isPdf ? "PDF certificate" : "No image added"}
                    </span>
                  )}
                </button>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#FFC928]">{certCategory}</span>
                  <span className="text-right text-[#A4AAB0]">{cert.issueDate}</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#F2F4F1]">
                  {cert.name}
                </h3>
                <p className="mt-1 text-sm text-[#A4AAB0]">{cert.issuingOrg}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#F2F4F1]/12 pt-3">
                <button
                  type="button"
                  aria-label={`View ${cert.name}`}
                  onClick={() => onSelectCertificate(cert)}
                  className="min-h-9 cursor-pointer text-xs font-medium text-[#F2F4F1] hover:text-[#FFC928]"
                >
                  View certificate
                </button>
                {hasVerifyLink(cert) && (
                  <MagneticButton
                    href={cert.credentialUrl}
                    ariaLabel={`Verify ${cert.name} with the issuer`}
                    strength={0.1}
                    className="inline-flex min-h-9 items-center gap-1 text-xs text-[#FFC928] hover:underline"
                  >
                    Verify <ExternalLink className="h-3 w-3" />
                  </MagneticButton>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>

      <CertificatePreviewModal certificate={selectedCertificate} onClose={onCloseCertificate} />
    </section>
  );
}
