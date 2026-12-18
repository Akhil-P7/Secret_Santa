"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Snowfall from "./Snowfall";

export default function Header() {
  const [snow, setSnow] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setSnow(localStorage.getItem("let-it-snow") !== "off");
    } catch {
      setSnow(true);
    }
  }, []);

  function toggleSnow() {
    const next = !snow;
    setSnow(next);
    try {
      localStorage.setItem("let-it-snow", next ? "on" : "off");
    } catch {
      // Private browsing can still use the switch for this visit.
    }
  }

  return (
    <>
      {snow && <Snowfall enabled={snow} />}
      <header className="relative z-10 border-b border-ice-200 bg-gradient-to-b from-frost/75 to-white/60">
        <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
          <Link href="/" className="flex min-h-11 items-center gap-2 font-display text-lg text-midnight">
            <span aria-hidden="true" className="text-2xl text-star">✦</span> Secret Santa, Sorted
          </Link>
          <button type="button" onClick={toggleSnow} disabled={snow === null} aria-pressed={snow === true}
            className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-midnight hover:bg-ice-100">
            <span aria-hidden="true" className={snow ? "h-3 w-3 rounded-full bg-glacier" : "h-3 w-3 rounded-full border-2 border-slate"} />
            Let it snow
          </button>
        </nav>
      </header>
    </>
  );
}
