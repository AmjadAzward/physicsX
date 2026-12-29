"use client";
import { Pause, Play, RotateCcw, StepForward, Square } from "lucide-react";
import { useEffect } from "react";
import { usePlayer, play } from "../lib/playback";
export function Transport() {
  const { playing, speed } = usePlayer();
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if ((e.target as HTMLElement).closest("input,textarea,select,button"))
        return;
      if (e.code === "Space") {
        play("toggle");
        e.preventDefault();
      }
      if (e.key === ".") play("step");
      if (e.key === "r") play("restart");
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  return (
    <div className="transport row">
      <button
        title="Restart (R)"
        aria-label="Restart"
        onClick={() => play("restart")}
      >
        <RotateCcw />
      </button>
      <button
        className="primary"
        title="Play / Pause (Space)"
        aria-label={playing ? "Pause" : "Play"}
        onClick={() => play("toggle")}
      >
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      <button title="Step (.)" aria-label="Step" onClick={() => play("step")}>
        <StepForward />
      </button>
      <button title="Stop" aria-label="Stop" onClick={() => play("stop")}>
        <Square />
      </button>
      <select
        aria-label="Speed"
        value={speed}
        onChange={(e) => usePlayer.setState({ speed: +e.target.value })}
      >
        {[0.1, 0.25, 0.5, 1, 2, 4, 8].map((x) => (
          <option value={x} key={x}>
            {x}×
          </option>
        ))}
      </select>
    </div>
  );
}
