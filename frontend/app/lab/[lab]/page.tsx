import { notFound } from "next/navigation";
import { labs, Lab } from "../../../simulations/core";
import Workspace from "../../../components/Workspace";
export function generateStaticParams() {
  return labs.map((lab) => ({ lab }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ lab: string }>;
}) {
  const { lab } = await params;
  if (!labs.includes(lab as Lab)) notFound();
  return <Workspace key={lab} lab={lab as Lab} />;
}
