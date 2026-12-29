export default function About() {
  return (
    <main className="page shell max-w-3xl">
      <h1>About PhysicsX</h1>
      <p>Simulate reality. Explore possibilities.</p>
      <p>
        PhysicsX is a free educational simulation laboratory by Amjad Azward.
        Its numerical models are intended for experimentation and instruction.
        Physical units and simplifying assumptions are documented in the lab
        guides.
      </p>
      <p>
        Original code is licensed under MIT. The interface uses React, Next.js,
        Three.js, Canvas and KaTeX. The optional server uses FastAPI, NumPy and
        compiled Mojo.
      </p>
      <a className="btn" href="https://github.com/AmjadAzward/physicsX">
        GitHub repository
      </a>
    </main>
  );
}
