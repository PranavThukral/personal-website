import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";

// Keep the share address, original file and preview together, outside Git.
// This is an unlisted public link. Knowing the slug is enough to view it.
const schema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  issuer: z.string().min(1),
  filename: z.string().regex(/^[\w.-]+\.pdf$/i),
  pdf: z.base64(),
  preview: z.base64(),
});

export const getDocument = cache((slug: string) => {
  const value = process.env.UNLISTED_DOCUMENT;
  if (!value) notFound();

  let data: unknown;
  try {
    data = JSON.parse(value);
  } catch {
    notFound();
  }
  const result = schema.safeParse(data);
  if (!result.success || slug !== result.data.slug) notFound();
  return result.data;
});
