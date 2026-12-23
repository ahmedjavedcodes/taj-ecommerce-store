"use client";
import { useEffect } from "react";
import { NO_TRACK_KEY } from "@/lib/track";

/** Staff browsing the shop shouldn't appear as customers: opening the admin marks this browser. */
export function NoTrack() {
  useEffect(() => {
    try {
      localStorage.setItem(NO_TRACK_KEY, "1");
    } catch {}
  }, []);
  return null;
}
