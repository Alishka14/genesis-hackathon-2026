"use client";
import { useEffect, useState } from "react";
import { isOptedOut, setOptOut } from "@/lib/client/tracking";

export function AnalyticsOptOut({ className = "text-left underline underline-offset-2 hover:text-paper" }: { className?: string }) {
  const [off, setOff] = useState<boolean | null>(null);
  useEffect(() => setOff(isOptedOut()), []);
  if (off === null) return <span className="h-5" />;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        setOptOut(!off);
        setOff(!off);
      }}
    >
      {off ? "Анонимная аналитика отключена — включить" : "Анонимная аналитика источников включена — отключить"}
    </button>
  );
}
