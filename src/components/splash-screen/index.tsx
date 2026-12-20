"use client";

import { motion as m } from "framer-motion";
import { useEffect, useState } from "react";
import Logo from "../logo";

export default function SplashScreen() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex flex-col items-center justify-center gap-6 bg-background">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <m.span
          className="absolute inset-0 rounded-full border-2 border-brand-200 border-t-brand-500"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, ease: "linear", repeat: Infinity }}
        />
        <m.div
          animate={{ scale: [1, 0.94, 1], opacity: [1, 0.75, 1] }}
          transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
        >
          <Logo disabledLink className="w-[64px]" />
        </m.div>
      </div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
        Loading
      </p>
    </div>
  );
}
