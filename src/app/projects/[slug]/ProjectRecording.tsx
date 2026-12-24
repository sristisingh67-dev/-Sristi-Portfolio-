"use client";

import { useEffect, useRef } from "react";

export function ProjectRecording({ file, title }: { file: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const pauseWhenHidden = () => {
      if (document.hidden) video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      video.pause();
    };
  }, []);

  return (
    <video
      ref={ref}
      controls
      muted
      playsInline
      preload="auto"
      src={`/projects/${file}#t=0.1`}
      aria-label={`${title} interface walkthrough`}
    />
  );
}
