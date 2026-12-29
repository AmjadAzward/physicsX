"use client";
import { use, useState, useEffect } from "react";
import Link from "next/link";
import { records } from "../../../lib/client";
import type { Experiment } from "../../../lib/files";
import Workspace from "../../../components/Workspace";
export default function Saved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params),
    [item, set] = useState<Experiment>(),
    [error, fail] = useState("");
  useEffect(() => {
    records()
      .then((all) => {
        const item = all.find((e) => e.id === id);
        if (item) set(item);
        else fail("Experiment unavailable in this library.");
      })
      .catch((e) => fail(String(e)));
  }, [id]);
  return item ? (
    <Workspace key={item.id} lab={item.config.lab} saved={item} />
  ) : (
    <main className="page shell">
      {error || "Loading experiment…"}{" "}
      <Link className="blue" href="/experiments">
        Back to library
      </Link>
    </main>
  );
}
