export type MediaCategory =
  | "profile"
  | "project"
  | "certificate"
  | "skill"
  | "experience"
  | "achievement"
  | "resume"
  | "favicon";

const ALLOWED_CATEGORY_MIMES: Record<MediaCategory, Set<string>> = {
  profile: new Set(["image/jpeg", "image/png", "image/webp"]),
  project: new Set(["image/jpeg", "image/png", "image/webp"]),
  skill: new Set(["image/jpeg", "image/png", "image/webp"]),
  experience: new Set(["image/jpeg", "image/png", "image/webp"]),
  achievement: new Set(["image/jpeg", "image/png", "image/webp"]),
  certificate: new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  resume: new Set(["application/pdf"]),
  favicon: new Set(["image/png", "image/x-icon"]),
};

const MAX_BYTES_IMAGE = 5 * 1024 * 1024;
const MAX_BYTES_PDF = 10 * 1024 * 1024;

export function detectMimeFromMagicBytes(bytes: Uint8Array): string | null {
  if (bytes.length < 4) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  // PDF: %PDF-
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "application/pdf";
  }

  // ICO: 00 00 01 00
  if (bytes[0] === 0x00 && bytes[1] === 0x00 && bytes[2] === 0x01 && bytes[3] === 0x00) {
    return "image/x-icon";
  }

  return null;
}

export function extensionForMime(mime: string): string {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
    case "application/pdf":
      return "pdf";
    case "image/x-icon":
      return "ico";
    default:
      return "bin";
  }
}

export function validateUploadFile(
  bytes: Uint8Array,
  category: MediaCategory,
): { ok: true; mime: string } | { ok: false; error: string; status: 400 | 413 | 415 } {
  if (bytes.byteLength === 0) {
    return { ok: false, error: "Uploaded file is empty", status: 400 };
  }

  const detectedMime = detectMimeFromMagicBytes(bytes);
  if (!detectedMime) {
    return {
      ok: false,
      error: "Unsupported file signature. Only JPG, PNG, WebP, ICO, or PDF files are accepted.",
      status: 415,
    };
  }

  const allowed = ALLOWED_CATEGORY_MIMES[category];
  if (!allowed || !allowed.has(detectedMime)) {
    return {
      ok: false,
      error: `File type ${detectedMime} is not permitted for ${category}.`,
      status: 415,
    };
  }

  const maxLimit = detectedMime === "application/pdf" ? MAX_BYTES_PDF : MAX_BYTES_IMAGE;
  if (bytes.byteLength > maxLimit) {
    const mb = Math.round(maxLimit / (1024 * 1024));
    return { ok: false, error: `File exceeds maximum size limit of ${mb} MB.`, status: 413 };
  }

  return { ok: true, mime: detectedMime };
}
