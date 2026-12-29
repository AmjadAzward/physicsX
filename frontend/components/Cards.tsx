"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { Lab, catalog, labs, random, defaults } from "../simulations/core";
import { escape, color } from "../simulations/fractals";
function Art({ lab }: { lab: Lab }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!,
      rnd = random(12);
    c.setTransform(2, 0, 0, 2, 300, 140);
    c.clearRect(-150, -70, 300, 140);
    const dot = (x: number, y: number, r: number, col: string) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 6.29);
      c.fill();
    };
    c.globalCompositeOperation = "lighter";
    if (lab === "gravity") {
      c.rotate(-0.28);
      for (let i = 0; i < 700; i++)
        dot(rnd() * 340 - 170, rnd() * 210 - 105, rnd() * 0.7, "#aaaaff88");
      for (let i = 1; i < 6; i++) {
        c.strokeStyle = "#649aff99";
        c.beginPath();
        c.ellipse(0, 0, i * 34, i * 14, 0, 0, 6.29);
        c.stroke();
        const a = i * 4.7 + 0.5;
        c.shadowBlur = 16;
        c.shadowColor = "#4ec3ff";
        dot(i * 34 * Math.cos(a), i * 14 * Math.sin(a), i + 1, "#77cdff");
      }
      c.shadowBlur = 40;
      dot(0, 0, 18, "#70caff");
      dot(0, 0, 15, "white");
    } else if (lab === "particles") {
      for (let i = 0; i < 2300; i++) {
        const t = rnd() * 1.9,
          s = rnd(),
          x = -119 + 123 * t + (rnd() - 0.5) * 36,
          y = 92 - (255 + s * 115) * t + 165 * t * t;
        dot(
          x,
          y,
          1.9 * rnd() ** 3 + 0.3,
          "hsla(" + (10 + s * 39) + " 97% 59% / .8)",
        );
      }
    } else if (lab === "fractals") {
      const cfg = defaults("fractals", "Julia");
      cfg.p.iterations = 65;
      for (let j = -70; j < 70; j++)
        for (let i = -150; i < 150; i++) {
          c.fillStyle =
            "rgb(" + color(escape(i / 93, j / 93, cfg), 2).join(",") + ")";
          c.fillRect(i, j, 1, 1);
        }
    } else if (lab === "chaos") {
      let x = 1,
        y = 1,
        z = 1;
      for (let i = 0; i < 15000; i++) {
        [x, y, z] = [
          x + 0.005 * 10 * (y - x),
          y + 0.005 * (x * (28 - z) - y),
          z + 0.005 * (x * y - 2.67 * z),
        ];
        dot(x * 5, 70 - z * 2.7, 0.64, "#f7529755");
      }
    } else if (lab === "sandbox") {
      for (let i = 0; i < 28; i++) {
        c.save();
        c.translate(rnd() * 280 - 140, rnd() * 120 - 60);
        c.rotate(rnd());
        c.strokeStyle = "#56dbc4";
        if (i % 2) c.strokeRect(-10, -10, 20, 20);
        else dot(0, 0, rnd() * 12 + 2, "#249796");
        c.restore();
      }
    } else {
      const fabric = lab === "cloth";
      for (let i = 0; i < (fabric ? 64 : 120); i++) {
        c.beginPath();
        c.strokeStyle = fabric
          ? "#9962eb9c"
          : lab === "fluid"
            ? "#0dddb738"
            : "#389dff40";
        for (let j = -160; j <= 160; j += 2) {
          const x = j + (fabric ? i - 35 : 0),
            y = fabric
              ? (i - 32) * 2.5 +
                22 * Math.sin(j / 36 + i / 20) +
                9 * Math.sin(j / 19)
              : lab === "fluid"
                ? 24 * Math.sin(j * 0.024 + i * 0.026) +
                  14 * Math.cos(j / 29 - i * 0.009) +
                  0.4 * (i - 60) +
                  10 * Math.sin(j / 17 + i / 22)
                : Math.sin(j / 31 + i * 0.028) * 42 * Math.cos(j / 91);
          c.lineTo(x, y);
          if (lab === "fluid" && rnd() < 0.02) {
            c.fillStyle = "#39ffdb55";
            c.fillRect(x, y, 1, 1);
          }
        }
        c.stroke();
      }
      if (fabric)
        for (let j = -160; j <= 160; j += 9) {
          c.beginPath();
          for (let i = 0; i < 64; i++)
            c.lineTo(
              j + i - 35,
              (i - 32) * 2.5 +
                22 * Math.sin(j / 36 + i / 20) +
                9 * Math.sin(j / 19),
            );
          c.stroke();
        }
    }
  }, [lab]);
  return <canvas ref={ref} width={600} height={280} aria-hidden />;
}
export function Cards() {
  return (
    <div className="cards">
      {labs.map((lab) => (
        <Link key={lab} className="labCard" href={"/lab/" + lab}>
          <Art lab={lab} />
          <div>
            <h3>
              {catalog[lab].title}
              <ArrowUpRight size={18} />
            </h3>
            <p>{catalog[lab].intro}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
