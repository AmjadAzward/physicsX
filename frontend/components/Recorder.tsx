import { Video, Square } from "lucide-react";
import { useRef, useState, useEffect, type RefObject } from "react";
import { download } from "../lib/files";

export default function Recorder({
  area,
  lab,
  fail,
}: {
  area: RefObject<HTMLDivElement | null>;
  lab: string;
  fail: (message: string) => void;
}) {
  const active = useRef<MediaRecorder | null>(null);
  const [running, setRunning] = useState(false);
  useEffect(
    () => () => {
      const r = active.current;
      if (r?.state === "recording") r.stop();
    },
    [],
  );
  function toggle() {
    if (active.current) {
      if (active.current.state === "recording") active.current.stop();
      return;
    }
    const canvas = area.current?.querySelector("canvas");
    if (!canvas) {
      fail("Wait for the simulation to load.");
      return;
    }
    let stream: MediaStream | undefined;
    function cleanup() {
      stream?.getTracks().forEach((t) => t.stop());
      active.current = null;
      setRunning(false);
    }
    try {
      const mimeType = [
        "video/webm;codecs=vp8",
        "video/webm",
        "video/mp4",
      ].find((type) => MediaRecorder.isTypeSupported(type));
      if (!mimeType) throw Error();
      stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 3000000,
      });
      const chunks: Blob[] = [];
      let size = 0;
      let failed = false;
      recorder.ondataavailable = ({ data }) => {
        if (data.size) {
          chunks.push(data);
          size += data.size;
        }
        if (size >= 35e6 && recorder.state === "recording") recorder.stop();
      };
      recorder.onerror = () => {
        failed = true;
        fail("Recording interrupted. Try a smaller canvas.");
      };
      recorder.onstop = () => {
        clearTimeout(timeout);
        cleanup();
        if (failed) return;
        if (!size) {
          fail("No frames captured. Play the simulation before recording.");
          return;
        }
        try {
          download(
            lab + (mimeType.includes("mp4") ? ".mp4" : ".webm"),
            new Blob(chunks, { type: mimeType }),
          );
        } catch {
          fail("Video export failed. Try a shorter recording.");
        }
      };
      recorder.start(500);
      const timeout = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 60000);
      active.current = recorder;
      setRunning(true);
    } catch {
      cleanup();
      fail("Canvas recording is unavailable in this browser.");
    }
  }
  const label = running ? "Stop and download recording" : "Record simulation";
  return (
    <button
      title={label}
      aria-label={label}
      aria-pressed={running}
      onClick={toggle}
    >
      {running ? <Square fill="#fb7185" color="#fb7185" /> : <Video />}
    </button>
  );
}
