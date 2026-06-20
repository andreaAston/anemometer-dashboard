"use client";

import { useEffect } from "react";

export default function HideSingleLetterBadges() {
  useEffect(() => {
    function hideSingleLetterBadges() {
      document.querySelectorAll<HTMLElement>(".rounded-full").forEach((el) => {
        const txt = (el.textContent || "").trim();
        if (txt.length === 1 && /^[A-Za-z0-9]$/.test(txt)) {
          el.style.display = "none";
        }
      });
    }

    hideSingleLetterBadges();

    const observer = new MutationObserver(hideSingleLetterBadges);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => observer.disconnect();
  }, []);

  return null;
}
