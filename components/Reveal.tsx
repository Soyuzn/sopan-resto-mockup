"use client";

import { useEffect, useRef, useState } from "react";

// Fades content up the first time it scrolls into view. IntersectionObserver works on every browser we target;
// the hidden start state only applies with JS on and motion allowed (see .reveal in globals.css).
export default function Reveal({ delay = 0, className = "", children }: { delay?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-shown={shown} style={{ "--d": `${delay}ms` } as React.CSSProperties} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
