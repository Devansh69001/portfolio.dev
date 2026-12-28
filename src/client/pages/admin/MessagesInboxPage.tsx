import { Check, Mail, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { ContactMessageItem } from "@shared/types";
import { ConfirmDialog, useToast } from "../../components/admin/AdminUi.tsx";
import { adminService } from "../../lib/appLayer.ts";

export function MessagesInboxPage() {
  const { notify } = useToast();
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageItem | null>(null);

  const load = useCallback(async () => {
    try {
      setMessages(await adminService.listMessages());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleRead = async (msg: ContactMessageItem) => {
    await adminService.setMessageRead(msg.id, !msg.isRead);
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminService.deleteMessage(deleteTarget.id);
    notify("success", "Message deleted.");
    setDeleteTarget(null);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-tag text-xs uppercase tracking-widest text-[#525760]">
          Visitor Postcards
        </p>
        <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">Messages Inbox</h2>
      </div>

      {loading ? (
        <p className="font-hand text-2xl text-[#525760]">Checking mailbox...</p>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#525760] bg-[#E6E9E4]/60 p-8 text-center">
          <Mail className="mx-auto mb-2 h-8 w-8 text-[#525760]" />
          <p className="font-hand text-2xl text-[#1C1D20]">Inbox is empty</p>
          <p className="text-xs text-[#525760]">
            Submissions from the public Contact form appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <article
              key={m.id}
              className={`rounded-2xl border-2 border-[#1C1D20] p-5 shadow-[4px_5px_0_#FFC928] ${
                m.isRead ? "bg-[#F2F4F1]" : "bg-[#E6E9E4]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-hand text-2xl font-bold">{m.name}</h3>
                    {!m.isRead && (
                      <span className="rounded-full bg-[#1C1D20] px-2 py-0.5 font-mono-tag text-[10px] text-[#F2F4F1]">
                        Unread
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${m.email}`}
                    className="font-mono-tag text-xs text-[#525760] underline"
                  >
                    {m.email}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono-tag text-[11px] text-[#525760]">
                    {new Date(m.createdAt).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleRead(m)}
                    title={m.isRead ? "Mark unread" : "Mark read"}
                    className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#F2F4F1] p-1.5"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    className="cursor-pointer rounded-lg border border-red-800/40 bg-red-50 p-1.5 text-red-900"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#1C1D20]">
                {m.message}
              </p>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Message?"
        message={`Delete message from "${deleteTarget?.name ?? ""}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
