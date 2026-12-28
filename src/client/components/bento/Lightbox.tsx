import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useModalDialog } from "../../hooks/useModalDialog.ts";

export interface LightboxImage {
  src: string;
  alt: string;
  caption: string;
}

const CONTROL =
  "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/20 bg-[#23252A] text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]";

/** Full-screen image viewer with zoom, arrow keys and previous/next. */
export function Lightbox({
  images,
  index,
  onChange,
  onClose,
}: {
  images: LightboxImage[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  useModalDialog(ref, true, onClose);

  const count = images.length;
  const image = images[index];

  useEffect(() => setZoomed(false), [index]);

  useEffect(() => {
    if (count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onChange((index + 1) % count);
      if (e.key === "ArrowLeft") onChange((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, index, onChange]);

  if (!image) return null;

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={image.caption}
      tabIndex={-1}
      data-lenis-prevent
      className="fixed inset-0 z-[60] flex flex-col bg-[#151619]/97 outline-none"
    >
      <div className="flex items-center justify-between gap-3 p-3 sm:p-4">
        <p className="min-w-0 text-sm text-[#F2F4F1]" aria-live="polite">
          {image.caption}
          {count > 1 && (
            <span className="ml-2 font-mono-tech text-xs text-[#A4AAB0]">
              {index + 1} / {count}
            </span>
          )}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className={CONTROL}
            aria-label={zoomed ? "Fit image to screen" : "Show image at full size"}
            onClick={() => setZoomed((z) => !z)}
          >
            {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
          </button>
          <button type="button" className={CONTROL} aria-label="Close image viewer" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        className={`min-h-0 flex-1 px-3 pb-3 ${zoomed ? "overflow-auto" : "flex items-center justify-center overflow-hidden"}`}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <img
          src={image.src}
          alt={image.alt}
          onClick={() => setZoomed((z) => !z)}
          className={
            zoomed
              ? "mx-auto w-[1600px] max-w-none cursor-zoom-out rounded-lg"
              : "max-h-full max-w-full cursor-zoom-in rounded-lg object-contain"
          }
        />
      </div>

      {count > 1 && (
        <div className="flex justify-center gap-3 pb-4">
          <button
            type="button"
            className={CONTROL}
            aria-label="Previous image"
            onClick={() => onChange((index - 1 + count) % count)}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            className={CONTROL}
            aria-label="Next image"
            onClick={() => onChange((index + 1) % count)}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
