import { useEffect, useState } from "react";
import usePlayer from "../../hooks/usePlayer.js";
import { findActiveLineIndex } from "./activeLyricLine.js";

// El tick global de `currentTime` es grueso (250 ms en web por `timeupdate`,
// 500 ms en mobile). La letra consulta el motor directamente a mayor resolución
// y solo re-renderiza cuando cambia la línea activa, no en cada muestra.
const POLL_MS = 50;

export default function useActiveLyricIndex(lines) {
  const { getAudioCurrentTime } = usePlayer();
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!Array.isArray(lines) || lines.length === 0) {
      setActiveIndex(-1);
      return undefined;
    }

    const tick = () => {
      const next = findActiveLineIndex(lines, getAudioCurrentTime() * 1000);
      setActiveIndex((prev) => (prev === next ? prev : next));
    };

    tick();
    const id = setInterval(tick, POLL_MS);

    return () => clearInterval(id);
  }, [lines, getAudioCurrentTime]);

  return activeIndex;
}
