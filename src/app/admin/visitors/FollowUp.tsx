"use client";
import { useTransition } from "react";
import { setMessaged } from "./actions";

/**
 * Opening the WhatsApp chat marks the shopper as messaged, so the list shows who is still to contact.
 * The mark can be taken off again.
 */
export function FollowUp({ visitId, href, messagedAt, compact }: { visitId: string; href: string; messagedAt: string | null; compact?: boolean }) {
  const [pending, start] = useTransition();
  const mark = (on: boolean) => start(() => setMessaged(visitId, on));
  return (
    <span className={`inline-flex flex-wrap items-center gap-2 ${compact ? "text-xs" : "text-sm"}`}>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={() => !messagedAt && mark(true)}
        className={`whitespace-nowrap bg-[#1f6f43] text-white ${compact ? "px-2 py-0.5" : "px-3 py-1.5"}`}
      >
        {messagedAt ? "WhatsApp again" : "Message on WhatsApp"}
      </a>
      {messagedAt ? (
        <button type="button" disabled={pending} onClick={() => mark(false)} className="underline opacity-70">
          Messaged ✓ (undo)
        </button>
      ) : (
        <button type="button" disabled={pending} onClick={() => mark(true)} className="underline opacity-70">
          Mark as messaged
        </button>
      )}
    </span>
  );
}
