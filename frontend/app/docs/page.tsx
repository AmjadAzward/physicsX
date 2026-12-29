import Link from "next/link";
export default function Docs() {
  return (
    <main className="page shell max-w-3xl">
      <h1>Using PhysicsX</h1>
      <h2>First experiment</h2>
      <p>
        Open a lab, select a preset, and change a parameter. New presets restart
        the calculation. In Compare, use the sliders button on each side to
        configure two setups. Comparison uses a common 120 Hz timestep. Restart
        after edits to align their starting times.
      </p>
      <h2>Playback and inspection</h2>
      <p>
        Space toggles playback. R restarts. A period advances one fixed step.
        Stop returns to time zero. Drag empty space to pan a 2D view, scroll to
        zoom, or select a body to edit it in Objects. Editing an object promotes
        the current layout to the new starting state. On a phone tap the sliders
        icon to open the inspector.
      </p>
      <h2>Read the instruments</h2>
      <p>
        FPS tracks display callbacks. UPS counts completed fixed updates per
        wall second. Compute is the last batch duration. Draw measures 2D
        drawing commands. Choose the graph menu to switch variables. Momentum
        components are px and py. Drift is energy change divided by the
        magnitude of starting energy. Values use normalized units unless the
        guide specifies otherwise.
      </p>
      <h2>Storage and exports</h2>
      <p>
        Save records a starting configuration in the active library. JSON
        exports reopen from Experiments. Measurements CSV includes the last
        1,200 samples. Trajectory CSV follows the current trail limit. Use the
        camera button to save an image.
      </p>
      <h2>Optional compute</h2>
      <p>
        Auto runs in the browser. Use Settings to connect a trusted FastAPI
        address. Select a server engine in Gravity Lab or run Benchmarks.
        Clearing the address returns to browser storage. A server connection
        uses a private client token stored in this browser. Export your
        experiments before clearing site data.
      </p>
      <div className="row">
        <Link className="btn primary" href="/lab">
          Choose a lab
        </Link>
        <Link className="btn" href="/learn">
          Equations and assumptions
        </Link>
        <Link className="btn" href="/about">
          About
        </Link>
      </div>
    </main>
  );
}
