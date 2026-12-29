import Link from "next/link";
import { ArrowRight, BookOpen, ArrowUpRight } from "lucide-react";
import Orbit from "../components/Orbit";
import { Cards } from "../components/Cards";
import { Button } from "../components/ui/button";
export default function Home() {
  return (
    <main className="home">
      <section className="hero shell">
        <Orbit />
        <div className="copy">
          <div className="eyebrow">
            <i />
            Interactive physics laboratory
          </div>
          <h1>
            Simulate reality.
            <br />
            <span>Explore possibilities.</span>
          </h1>
          <p>
            Run real-time physics experiments, change the variables, and see the
            math in motion.
          </p>
          <div className="row">
            <Button asChild>
              <Link href="/lab/gravity">
                Launch lab <ArrowRight size={18} />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/docs">
                <BookOpen size={17} />
                Documentation
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="shell gallery">
        <div className="row justify-between mb-6">
          <h2>Simulation labs</h2>
          <Link className="row blue text-sm" href="/lab">
            View all labs <ArrowRight size={16} />
          </Link>
        </div>
        <Cards />
        <div className="page">
          <h2>From equations to experiments</h2>
          <p>
            Start in your browser with JavaScript, Canvas and WebGL. Connect a
            local Python server to compare NumPy and optional compiled Mojo
            kernels on the same inputs.
          </p>
          <div className="row">
            <Link className="btn" href="/benchmarks">
              Benchmark engines <ArrowRight size={16} />
            </Link>
            <Link href="/about" className="btn ghost">
              Open source · MIT <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
