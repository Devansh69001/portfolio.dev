export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface EventEntry {
  id: string;
  title: string;
  place: string;
  dateLabel: string;
  role: "Winner" | "Presenter" | "Attendee" | "Participant";
  summary: string;
  photos: GalleryPhoto[];
}

/** Events in newest-first order. Every photo ships in public/portfolio/events. */
export const EVENTS: EventEntry[] = [
  {
    id: "solveexpo-2026",
    title: "SolveExpo '26",
    place: "Jai Narain College of Technology, Bhopal",
    dateLabel: "30 Mar 2026",
    role: "Winner",
    summary: "First rank in a problem-solving and startup innovation competition.",
    photos: [
      {
        src: "/portfolio/events/solveexpo-2026-ceremony.webp",
        alt: "Winning teams and faculty on stage at SolveExpo 2026, holding certificates and prize boards",
        caption: "Prize ceremony at JNCT Bhopal",
      },
      {
        src: "/portfolio/events/solveexpo-2026-trophy.webp",
        alt: "Gold SolveExpo trophy with a First Prize plate",
        caption: "First prize trophy",
      },
    ],
  },
  {
    id: "cyseck-2026",
    title: "CySecK Annual Cybersecurity Conference 2025–26",
    place: "Bengaluru",
    dateLabel: "17 Mar 2026",
    role: "Attendee",
    summary: "Attended as a student.",
    photos: [
      {
        src: "/portfolio/events/cyseck-2026-group.webp",
        alt: "Group of attendees in blue CySecK shirts on the conference stage, with Devansh Gupta at the far right",
        caption: "Group photo on stage",
      },
      {
        src: "/portfolio/events/cyseck-2026-registration.webp",
        alt: "Devansh Gupta wearing a student badge in front of the conference registration board",
        caption: "At the registration desk",
      },
    ],
  },
  {
    id: "technium-2026",
    title: "IETE TECHNIUM 26",
    place: "HKBK College of Engineering",
    dateLabel: "2026",
    role: "Winner",
    summary: "Received a winner certificate at the award ceremony.",
    photos: [
      {
        src: "/portfolio/events/technium-2026-award.webp",
        alt: "Devansh Gupta, second from left, holding a winner certificate with a teammate and three faculty members",
        caption: "Award ceremony",
      },
    ],
  },
];
