import type { Metadata } from "next";
import Image from "next/image";
import { Icon } from "../components/glyph";
import { site } from "../portfolio";
import { getDocument } from "./document";
import styles from "./document.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[document]">): Promise<Metadata> {
  const { title, issuer } = getDocument((await params).document);
  return {
    title,
    description: `${site.name} · ${issuer}`,
    referrer: "no-referrer",
    robots: "noindex, nofollow, noarchive, nosnippet, noimageindex",
    openGraph: null,
    twitter: null,
  };
}

export default async function DocumentPage({ params }: PageProps<"/[document]">) {
  const { title, issuer, slug, filename, preview } = getDocument(
    (await params).document,
  );
  const href = `/${slug}/pdf`;

  return (
    <main id="main-content" className={styles.document}>
      <header className={styles.heading}>
        <div>
          <p>{issuer}</p>
          <h1>{title}</h1>
        </div>
        <div className={styles.actions}>
          <a href={href} target="_blank" rel="noreferrer">
            Open PDF <Icon name="arrow" width={16} height={16} />
          </a>
          <a href={href} download={filename}>
            Download PDF
            <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
              <path
                d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </a>
        </div>
      </header>
      <a href={href} target="_blank" rel="noreferrer" className={styles.sheet}>
        <Image
          src={`data:image/webp;base64,${preview}`}
          alt={`Open ${site.name}’s ${title.toLowerCase()} from ${issuer} as a PDF`}
          width={1224}
          height={1584}
          unoptimized
          loading="eager"
        />
      </a>
    </main>
  );
}
