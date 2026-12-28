import { Eraser, Layers, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "./AdminUi.tsx";

export function SlotGeneratorBar({
  entityLabel,
  currentCount,
  assignedTarget,
  onGenerate,
  onClearPlaceholders,
}: {
  entityLabel: "Project" | "Certificate";
  currentCount: number;
  assignedTarget: number;
  onGenerate: (mode: "target" | "append", count: number) => Promise<void>;
  onClearPlaceholders: () => Promise<void>;
}) {
  const [targetSlots, setTargetSlots] = useState(Math.max(1, assignedTarget || currentCount));
  const [appendCount, setAppendCount] = useState(2);
  const [busy, setBusy] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    setTargetSlots(Math.max(1, assignedTarget || currentCount));
  }, [assignedTarget, currentCount]);

  const runAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-[#1C1D20] bg-[#E6E9E4]/70 p-4 shadow-[4px_5px_0_#FFC928]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1C1D20] bg-[#F2F4F1]">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-hand text-2xl font-bold leading-none text-[#1C1D20]">
              Auto-Generate {entityLabel} Slots
            </h3>
            <p className="mt-0.5 font-mono-tag text-[11px] text-[#525760]">
              Active: {currentCount} • Assigned Target: {assignedTarget}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Set Target Slot Count */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#1C1D20] bg-[#F2F4F1] p-1">
            <input
              type="number"
              min={1}
              max={30}
              aria-label={`Target ${entityLabel} slots`}
              value={targetSlots}
              onChange={(e) => setTargetSlots(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
              className="w-14 rounded-lg bg-[#E6E9E4] px-2 py-1 text-center font-mono-tag text-xs"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => void runAction(() => onGenerate("target", targetSlots))}
              className="cursor-pointer rounded-lg bg-[#1C1D20] px-3 py-1.5 text-xs font-medium text-[#F2F4F1] disabled:opacity-50"
            >
              Assign Target Slots
            </button>
          </div>

          {/* Append N New Slots */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#1C1D20] bg-[#F2F4F1] p-1">
            <input
              type="number"
              min={1}
              max={20}
              aria-label={`Number of ${entityLabel} slots to add`}
              value={appendCount}
              onChange={(e) => setAppendCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
              className="w-12 rounded-lg bg-[#E6E9E4] px-2 py-1 text-center font-mono-tag text-xs"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => void runAction(() => onGenerate("append", appendCount))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#1C1D20] bg-[#FFC928] px-3 py-1.5 text-xs font-medium text-[#1C1D20] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Slots
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#525760] bg-[#F2F4F1] px-3 py-2 text-xs font-medium text-[#1C1D20] hover:bg-[#E6E9E4]"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear Empty Placeholders
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title={`Clear Unused ${entityLabel} Slots?`}
        message={`This removes only unedited blank [${entityLabel.toUpperCase()} XX] placeholder entries. Your customized items and uploaded media stay untouched.`}
        confirmLabel="Clear Empty Slots"
        busy={busy}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          void runAction(async () => {
            await onClearPlaceholders();
            setConfirmClearOpen(false);
          });
        }}
      />
    </div>
  );
}
