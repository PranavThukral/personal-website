import { getDocument } from "../document";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/[document]/pdf">,
) {
  const { pdf, filename } = getDocument((await params).document);
  return new Response(Buffer.from(pdf, "base64"), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}
