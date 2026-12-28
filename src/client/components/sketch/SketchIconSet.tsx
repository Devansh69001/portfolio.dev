import type { SVGProps } from "react";
import type { SketchIconName, SocialPlatform } from "@shared/types";

interface IconProps extends SVGProps<SVGSVGElement> {
  name: SketchIconName | string;
}

export const SKETCH_ICON_CHOICES: Array<{ id: SketchIconName; label: string }> = [
  { id: "nib", label: "Ink Nib" },
  { id: "code", label: "Code Brackets" },
  { id: "layers", label: "Sketch Layers" },
  { id: "compass", label: "Drafting Compass" },
  { id: "terminal", label: "Terminal" },
  { id: "sparkles", label: "Creative Spark" },
  { id: "cloud", label: "Cloud" },
  { id: "cube", label: "3D Cube" },
  { id: "palette", label: "Palette" },
  { id: "database", label: "Data Cylinder" },
  { id: "globe", label: "World Web" },
  { id: "camera", label: "Lens" },
];

export function SketchSkillIcon({ name, className = "h-7 w-7", ...props }: IconProps) {
  const base = {
    viewBox: "0 0 36 36",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    ...props,
  };

  switch (name) {
    case "nib":
      return (
        <svg {...base}>
          <path d="M18 4L28 16L22 28H14L8 16L18 4Z" />
          <path d="M18 4V16" />
          <circle cx="18" cy="18" r="2.2" />
          <path d="M12 31H24" />
        </svg>
      );
    case "code":
      return (
        <svg {...base}>
          <path d="M12 10L5 18L12 26" />
          <path d="M24 10L31 18L24 26" />
          <path d="M20.5 7.5L15.5 28.5" />
        </svg>
      );
    case "layers":
      return (
        <svg {...base}>
          <path d="M18 6L31 13L18 20L5 13L18 6Z" />
          <path d="M6 19L18 25.5L30 19" />
          <path d="M6 24.5L18 31L30 24.5" />
        </svg>
      );
    case "compass":
      return (
        <svg {...base}>
          <circle cx="18" cy="9" r="3" />
          <path d="M16.5 11.8L9 30" />
          <path d="M19.5 11.8L27 30" />
          <path d="M11 22C15 24 21 24 25 22" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...base}>
          <rect x="4" y="7" width="28" height="22" rx="4" />
          <path d="M10 14L15 18.5L10 23" />
          <path d="M18 23H26" />
        </svg>
      );
    case "cloud":
      return (
        <svg {...base}>
          <path d="M10 26H26C29 26 31 23.8 31 21C31 18.5 29 16.4 26.4 16.2C25.5 11.8 21.8 9 17.5 9C13 9 9.5 12.2 9.2 16.6C6.8 17 5 19 5 21.5C5 24 7.2 26 10 26Z" />
        </svg>
      );
    case "cube":
      return (
        <svg {...base}>
          <path d="M18 5L29 11.5V24.5L18 31L7 24.5V11.5L18 5Z" />
          <path d="M18 18L29 11.5" />
          <path d="M18 18L7 11.5" />
          <path d="M18 18V31" />
        </svg>
      );
    case "palette":
      return (
        <svg {...base}>
          <path d="M18 5C10.5 5 5 10.5 5 18C5 25.5 10.5 31 17.5 31C19.5 31 20.8 29.5 20.5 27.6C20.2 26 21.4 24.5 23 24.5H26C29 24.5 31 22 31 18.5C31 11 25.5 5 18 5Z" />
          <circle cx="12" cy="15" r="1.4" />
          <circle cx="17.5" cy="11.5" r="1.4" />
          <circle cx="24" cy="14" r="1.4" />
        </svg>
      );
    case "database":
      return (
        <svg {...base}>
          <ellipse cx="18" cy="9.5" rx="10.5" ry="4" />
          <path d="M7.5 9.5V26.5C7.5 28.8 12.2 30.5 18 30.5C23.8 30.5 28.5 28.8 28.5 26.5V9.5" />
          <path d="M7.5 18C7.5 20.3 12.2 22 18 22C23.8 22 28.5 20.3 28.5 18" />
        </svg>
      );
    case "globe":
      return (
        <svg {...base}>
          <circle cx="18" cy="18" r="12" />
          <ellipse cx="18" cy="18" rx="5.5" ry="12" />
          <path d="M6.5 14H29.5" />
          <path d="M6.5 22H29.5" />
        </svg>
      );
    case "camera":
      return (
        <svg {...base}>
          <path d="M6 12H11L13.5 8.5H22.5L25 12H30C31.2 12 32 13 32 14.2V26.5C32 27.8 31.2 28.5 30 28.5H6C4.8 28.5 4 27.8 4 26.5V14.2C4 13 4.8 12 6 12Z" />
          <circle cx="18" cy="20" r="5" />
        </svg>
      );
    case "sparkles":
    default:
      return (
        <svg {...base}>
          <path d="M18 5L20.5 14.5L30 17L20.5 19.5L18 29L15.5 19.5L6 17L15.5 14.5L18 5Z" />
          <path d="M28 7V11M26 9H30" />
        </svg>
      );
  }
}

export function SketchNavIcon({
  section,
  className = "h-5 w-5",
}: {
  section: "home" | "about" | "skills" | "projects" | "experience" | "contact";
  className?: string;
}) {
  const common = {
    viewBox: "0 0 28 28",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (section) {
    case "home":
      return (
        <svg {...common}>
          <path d="M4 13L14 5L24 13" />
          <path d="M7 11.5V23H21V11.5" />
          <path d="M12 23V16.5H16V23" />
        </svg>
      );
    case "about":
      return (
        <svg {...common}>
          <path d="M4 6.5C8 6.5 12 8 14 10C16 8 20 6.5 24 6.5V21.5C20 21.5 16 22.5 14 24C12 22.5 8 21.5 4 21.5V6.5Z" />
          <path d="M14 10V24" />
        </svg>
      );
    case "skills":
      return (
        <svg {...common}>
          <ellipse cx="14" cy="11" rx="6.5" ry="7.5" />
          <path d="M14 18.5C13 21 15.5 23 13.5 25.5" />
          <path d="M11 8C11.5 6.5 13 5.5 14.5 5.5" />
        </svg>
      );
    case "projects":
      return (
        <svg {...common}>
          <rect x="4" y="8" width="20" height="15" rx="3" />
          <path d="M10 4L14 8L18 4" />
          <rect x="7" y="11" width="10" height="9" rx="1.5" />
          <circle cx="20.5" cy="13" r="1" />
          <circle cx="20.5" cy="17.5" r="1" />
        </svg>
      );
    case "experience":
      return (
        <svg {...common}>
          <circle cx="14" cy="11" r="6" />
          <path d="M10.5 16L9 24.5L14 21.5L19 24.5L17.5 16" />
        </svg>
      );
    case "contact":
      return (
        <svg {...common}>
          <path d="M24 5L4 13L11.5 16.5L15 24L24 5Z" />
          <path d="M11.5 16.5L24 5" />
        </svg>
      );
  }
}

export function SketchSocialIcon({
  platform,
  className = "h-5 w-5",
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  const common = {
    viewBox: "0 0 28 28",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (platform) {
    case "email":
      return (
        <svg {...common}>
          <rect x="4" y="7" width="20" height="14" rx="2.5" />
          <path d="M4.5 8L14 15.5L23.5 8" />
        </svg>
      );
    case "github":
      return (
        <svg {...common}>
          <path d="M10 23V19.5C7 20.2 6 18 6 18C5.4 16.5 4.5 16 4.5 16C3.4 15.2 4.6 15.2 4.6 15.2C5.8 15.3 6.5 16.5 6.5 16.5C7.6 18.4 9.5 17.8 10.2 17.5" />
          <path d="M18 23V19C18 17.8 17.6 17 17 16.5C19.8 16.1 22.8 15 22.8 10.2C22.8 8.8 22.3 7.7 21.4 6.8C21.6 6.4 22 4.8 21.2 3.2C21.2 3.2 20 2.8 17.4 4.6C15.2 4 12.8 4 10.6 4.6C8 2.8 6.8 3.2 6.8 3.2C6 4.8 6.4 6.4 6.6 6.8C5.7 7.7 5.2 8.8 5.2 10.2C5.2 15 8.2 16.1 11 16.5C10.5 17 10.1 17.8 10 19" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="20" height="20" rx="3.5" />
          <path d="M9.5 12V19.5" />
          <circle cx="9.5" cy="8.8" r="0.8" fill="currentColor" />
          <path d="M14 19.5V12.5" />
          <path d="M14 14.5C14.8 12.8 18.5 12.5 19 15.5V19.5" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="4.5" y="4.5" width="19" height="19" rx="5" />
          <circle cx="14" cy="14" r="4.2" />
          <circle cx="19.3" cy="8.7" r="0.9" fill="currentColor" />
        </svg>
      );
    case "website":
    case "other":
    default:
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="9.5" />
          <ellipse cx="14" cy="14" rx="4.2" ry="9.5" />
          <path d="M5 14H23" />
        </svg>
      );
  }
}
