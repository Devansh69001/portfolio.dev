/** Small moving bars that show sound is playing. They stay still with reduced motion. */
export function SoundBars({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex h-3.5 items-end gap-[2px] ${className}`}>
      {[0, 1, 2].map((n) => (
        <span key={n} className="sound-bar h-full w-[3px] rounded-full bg-current" style={{ animationDelay: `${n * -0.35}s` }} />
      ))}
    </span>
  );
}
