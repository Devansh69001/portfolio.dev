import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, FileCheck2, FolderKanban, Layers } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from "react";

export type WipeTransitionObject =
  | {
      kind: "project";
      title: string;
      code: string;
      category: string;
      thumbnailUrl?: string | null;
    }
  | {
      kind: "certificate";
      title: string;
      issuer: string;
      date: string;
      isPdf?: boolean;
      previewUrl?: string | null;
    }
  | {
      kind: "route";
      title: string;
      subtitle: string;
    };

interface WipeState {
  id: string;
  phase: "enter" | "exit";
  target: WipeTransitionObject;
}

interface ObjectWipeContextValue {
  triggerObjectWipe: (target: WipeTransitionObject, onMidpoint: () => void) => void;
}

const ObjectWipeContext = createContext<ObjectWipeContextValue>({
  triggerObjectWipe: (_, cb) => cb(),
});

export function ObjectWipeProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [wipe, setWipe] = useState<WipeState | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const triggerObjectWipe = useCallback(
    (target: WipeTransitionObject, onMidpoint: () => void) => {
      if (reduced) {
        onMidpoint();
        return;
      }

      clearTimers();
      const id = crypto.randomUUID();
      setWipe({ id, phase: "enter", target });

      const midTimer = window.setTimeout(() => {
        onMidpoint();
        setWipe((prev) => (prev && prev.id === id ? { ...prev, phase: "exit" } : prev));
      }, 280);

      const endTimer = window.setTimeout(() => {
        setWipe((prev) => (prev && prev.id === id ? null : prev));
      }, 640);

      timersRef.current.push(midTimer, endTimer);
    },
    [reduced],
  );

  return (
    <ObjectWipeContext.Provider value={{ triggerObjectWipe }}>
      {children}

      <AnimatePresence>
        {wipe && (
          <motion.div
            key={wipe.id}
            aria-hidden="true"
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={
              wipe.phase === "enter"
                ? { clipPath: "inset(0 0% 0 0)" }
                : { clipPath: "inset(0 0% 0 100%)" }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: 0.27, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-[#1C1D20] px-6"
          >
            {/* Leading Sunshine Yellow Wipe Accent Strip */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1.5 bg-[#FFC928] shadow-[0_0_24px_rgba(255,201,40,0.65)]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-1.5 bg-[#FFC928] shadow-[0_0_24px_rgba(255,201,40,0.65)]"
            />

            {/* Subtle Canvas Dot Matrix inside Curtain */}
            <div
              aria-hidden="true"
              className="tech-dot-matrix absolute inset-0 opacity-35"
            />

            {/* Centered Project / Certificate Transition Object */}
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-[#FFC928]/60 bg-[#23252A] p-6 shadow-2xl"
            >
              {wipe.target.kind === "project" ? (
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#F2F4F1]/20 bg-[#151619]">
                    {wipe.target.thumbnailUrl ? (
                      <img
                        src={wipe.target.thumbnailUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <FolderKanban className="h-7 w-7 text-[#FFC928]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#FFC928]">
                      PROJECT OBJECT // {wipe.target.code}
                    </span>
                    <p className="mt-1 truncate font-display text-lg font-bold text-[#F2F4F1]">
                      {wipe.target.title}
                    </p>
                    <p className="font-mono-tech text-[11px] text-[#A4AAB0]">
                      {wipe.target.category}
                    </p>
                  </div>
                </div>
              ) : wipe.target.kind === "certificate" ? (
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#FFC928]/45 bg-[#151619]">
                    {wipe.target.previewUrl && !wipe.target.isPdf ? (
                      <img
                        src={wipe.target.previewUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : wipe.target.isPdf ? (
                      <FileCheck2 className="h-7 w-7 text-[#FFC928]" />
                    ) : (
                      <Award className="h-7 w-7 text-[#FFC928]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#FFC928]">
                      CERTIFICATE OBJECT // {wipe.target.date || "VERIFIED"}
                    </span>
                    <p className="mt-1 truncate font-display text-lg font-bold text-[#F2F4F1]">
                      {wipe.target.title}
                    </p>
                    <p className="truncate font-mono-tech text-[11px] text-[#A4AAB0]">
                      {wipe.target.issuer}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#FFC928]/50 bg-[#151619]">
                    <Layers className="h-6 w-6 text-[#FFC928]" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#FFC928]">
                      WORKSPACE TRANSITION
                    </span>
                    <p className="mt-1 truncate font-display text-lg font-bold text-[#F2F4F1]">
                      {wipe.target.title}
                    </p>
                    <p className="truncate font-mono-tech text-[11px] text-[#A4AAB0]">
                      {wipe.target.subtitle}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ObjectWipeContext.Provider>
  );
}

export function useObjectWipe() {
  return useContext(ObjectWipeContext);
}
