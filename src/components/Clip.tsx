import { useEffect, useRef, useState } from "react";
import { usePlayback } from "../playback.ts";
import "./Clip.css";

/** A silent loop over the card's image. Nothing downloads until it plays. */
export function Clip({ src }: { src: string }) {
  const playing = usePlayback();
  const [started, setStarted] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const node = video.current;
    if (!node || !playing) return;
    const observer = new IntersectionObserver(([hit]) => {
      // The browser may refuse to play, as in low power mode. The image stays.
      if (hit.isIntersecting) node.play().catch(() => {});
      else node.pause();
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.pause();
    };
  }, [playing]);

  return (
    <video
      ref={video}
      className="clip"
      src={`${import.meta.env.BASE_URL}${src}`}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
      data-started={started}
      onPlaying={() => setStarted(true)}
    />
  );
}
