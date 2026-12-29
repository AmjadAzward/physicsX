"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Settings, Menu, X } from "lucide-react";
export default function Nav() {
  const path = usePathname(),
    [open, set] = useState(false);
  return (
    <header>
      <div className="nav shell">
        <Link className="brand" href="/" onClick={() => set(false)}>
          <img src="/physicsx.svg" alt="" width="36" height="36" />
          Physics<span>X</span>
        </Link>
        <nav className={open ? "open" : ""}>
          {[
            "Labs",
            "Experiments",
            "Compare",
            "Benchmarks",
            "Learn",
            "Docs",
          ].map((item, i) => {
            const href = i ? "/" + item.toLowerCase() : "/lab";
            return (
              <Link
                key={item}
                className={path.startsWith(href) ? "active" : ""}
                href={href}
                onClick={() => set(false)}
              >
                {item}
              </Link>
            );
          })}
        </nav>
        <div className="row">
          <a
            className="repo"
            href="https://github.com/AmjadAzward/physicsX"
            aria-label="GitHub repository"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.24c-3.34.72-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
            </svg>
          </a>
          <Link href="/settings" aria-label="Settings">
            <Settings size={20} />
          </Link>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
