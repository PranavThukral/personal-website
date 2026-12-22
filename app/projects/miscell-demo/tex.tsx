import katex from "katex";
import "katex/dist/katex.min.css";

export function Tex({
  children,
  block = false,
}: {
  children: string;
  block?: boolean;
}) {
  const html = katex.renderToString(children, {
    displayMode: block,
    output: "htmlAndMathml",
    strict: "error",
  });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
