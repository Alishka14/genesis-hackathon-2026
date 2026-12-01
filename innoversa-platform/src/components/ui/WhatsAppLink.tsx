"use client";
import { COMPANY } from "@/lib/site";
import { track } from "@/lib/client/tracking";

/** Number taken from the current site; owner must confirm WhatsApp is active on it. */
export function WhatsAppLink({ className = "", label = "Написать в WhatsApp" }: { className?: string; label?: string }) {
  return (
    <a
      href={`https://wa.me/${COMPANY.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => track("whatsapp_clicked")}
    >
      {label}
    </a>
  );
}
