"use client";

import { useState, type ReactNode } from "react";

/**
 * A page from another site, such as a map or a video. Those sites save cookies,
 * so it loads only when the visitor asks for it.
 */
export default function EmbedOnRequest({
  src,
  title,
  show,
  notice,
  icon,
}: {
  src: string;
  title: string;
  show: string;
  notice: string;
  icon: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const frame = "aspect-4/3 w-full rounded-2xl sm:aspect-video";

  if (!shown) {
    return (
      <div
        className={`${frame} bg-primary/10 flex flex-col items-center justify-center gap-4 px-6 text-center`}
      >
        <button
          type="button"
          onClick={() => setShown(true)}
          className="button-primary flex items-center gap-2 rounded-full px-8 py-4 text-base"
        >
          {icon}
          {show}
        </button>
        <p className="text-muted text-sm">{notice}</p>
      </div>
    );
  }

  return (
    <iframe
      // The button that had the focus is gone, so the frame takes it.
      ref={focus}
      src={src}
      title={title}
      // Maps and players need scripts and their own storage, so the sandbox
      // must allow both tokens.
      // oxlint-disable-next-line react/iframe-missing-sandbox
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture; gyroscope; accelerometer; xr-spatial-tracking"
      // YouTube refuses to play for a page that hides its address.
      referrerPolicy="strict-origin-when-cross-origin"
      className={frame}
    />
  );
}

function focus(frame: HTMLIFrameElement | null) {
  frame?.focus();
}
