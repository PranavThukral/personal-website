import Link from "next/link";
import { Icon } from "./components/glyph";

export default function NotFound() {
  return (
    <main id="main-content" className="article-main not-found">
      <h1>A little off the beaten path.</h1>
      <p>That page doesn’t exist. There’s plenty to explore back home.</p>
      <Link className="text-link" href="/">
        <Icon name="back" /> Back home
      </Link>
    </main>
  );
}
