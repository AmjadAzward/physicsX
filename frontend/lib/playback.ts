import { create } from "zustand";
type Player = { playing: boolean; speed: number; step: number; reset: number };
export const usePlayer = create<Player>(() => ({
  playing: true,
  speed: 1,
  step: 0,
  reset: 0,
}));
export function play(
  action: "play" | "pause" | "step" | "restart" | "stop" | "toggle",
) {
  usePlayer.setState((s) => ({
    playing:
      action === "toggle"
        ? !s.playing
        : action === "restart" || action === "play",
    step: s.step + Number(action === "step"),
    reset: s.reset + Number(action === "restart" || action === "stop"),
  }));
}
