import "@fontsource-variable/geist";
import "@fontsource-variable/jetbrains-mono";
import "./style.css";
import Nav from "../components/Nav";
export const metadata = {
  title: "PhysicsX — Interactive Physics Laboratory",
  description:
    "Simulate reality. Explore possibilities. Run interactive numerical experiments in your browser.",
  openGraph: {
    title: "PhysicsX",
    description: "Eight interactive physics laboratories.",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
import "./home.css";
import "./workspace.css";
