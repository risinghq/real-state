"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import type { Dictionary } from "@/i18n/dictionaries";

const PlaceMap = dynamic(() => import("./PlaceMap"), { ssr: false });

/** The interactive map of one listing. It loads when it is about to be seen. */
export default function LazyPlaceMap(
  props: React.ComponentProps<typeof PlaceMap> & { t: Dictionary["map"] },
) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!frame.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setNear(true);
      },
      { rootMargin: "300px" },
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      className="bg-primary/10 h-[25rem] overflow-hidden rounded-2xl"
    >
      {near && <PlaceMap {...props} />}
    </div>
  );
}
