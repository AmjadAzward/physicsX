import "katex/dist/katex.min.css";
import katex from "katex";
import Link from "next/link";
import lessons from "../../lib/lessons.json";
import { labs, catalog } from "../../simulations/core";
export default function Learn() {
  return (
    <main className="page shell max-w-4xl stack">
      <h1>Lab guides</h1>
      <div className="row">
        {labs.map((k) => (
          <a className="btn" href={"#" + k} key={k}>
            {catalog[k].title}
          </a>
        ))}
      </div>
      {labs.map((k) => {
        const [eq, background, method, activity] = lessons[k];
        return (
          <article key={k} className="panel scroll-m-4" id={k}>
            <h2>{catalog[k].title}</h2>
            <p>{background}</p>
            <div
              className="overflow-auto blue"
              dangerouslySetInnerHTML={{
                __html: katex.renderToString(eq, { displayMode: true }),
              }}
            />
            <p>{method}</p>
            <h3>Try it</h3>
            <p>{activity}</p>
            <Link href={"/lab/" + k} className="btn">
              Open {catalog[k].title}
            </Link>
          </article>
        );
      })}
    </main>
  );
}
