import { CalendarDays, MapPin } from "lucide-react";
import { useState } from "react";
import { thumbUrl } from "@shared/placeholders";
import { EVENTS } from "../../lib/eventsGallery.ts";
import { Lightbox } from "./Lightbox.tsx";

const ALL_PHOTOS = EVENTS.flatMap((event) =>
  event.photos.map((photo) => ({ ...photo, caption: `${event.title}: ${photo.caption}` })),
);

export function EventsGallerySection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="events"
      aria-label="Conferences, events and gallery"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-8">
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
          09 // EVENTS &amp; GALLERY
        </span>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
          Conferences, Events &amp; Gallery
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#A4AAB0]">
          Photos from competitions and conferences. Select a photo to see it full size.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {EVENTS.map((event) => (
          <article key={event.id} className="bento-card flex flex-col rounded-2xl p-5">
            <div className={`grid gap-2 ${event.photos.length > 1 ? "grid-cols-2" : ""}`}>
              {event.photos.map((photo) => (
                <button
                  key={photo.src}
                  type="button"
                  aria-label={`View photo: ${photo.caption}, ${event.title}`}
                  onClick={() => setOpenIndex(ALL_PHOTOS.findIndex((p) => p.src === photo.src))}
                  className="h-52 cursor-pointer overflow-hidden rounded-xl border border-[#F2F4F1]/12 bg-[#151619] transition-colors hover:border-[#FFC928]"
                >
                  <img
                    src={thumbUrl(photo.src)!}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-[50%_35%]"
                  />
                </button>
              ))}
            </div>
            <span
              className={`mt-4 w-fit rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                event.role === "Winner"
                  ? "border-[#FFC928]/60 bg-[#FFC928]/15 text-[#FFC928]"
                  : "border-[#F2F4F1]/20 bg-[#151619] text-[#F2F4F1]"
              }`}
            >
              {event.role}
            </span>
            <h3 className="mt-3 font-display text-lg font-semibold text-[#F2F4F1]">{event.title}</h3>
            <p className="mt-2 flex items-start gap-1.5 text-xs text-[#A4AAB0]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFC928]" />
              {event.place}
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-xs text-[#A4AAB0]">
              <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFC928]" />
              {event.dateLabel}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A4AAB0]">{event.summary}</p>
          </article>
        ))}
      </div>

      {openIndex !== null && (
        <Lightbox
          images={ALL_PHOTOS}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </section>
  );
}
