import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { experience, projects } from "../../portfolio";
import { EntryArticle } from "../../components/entry-article";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return experience.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = experience.find((role) => role.slug === slug);
  if (!entry) notFound();
  return {
    title: `${entry.title} — ${entry.subtitle}`,
    description: entry.summary,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      title: `${entry.title} — ${entry.subtitle}`,
      description: entry.summary,
      url: `/work/${slug}`,
      type: "article",
    },
    twitter: {
      title: `${entry.title} — ${entry.subtitle}`,
      description: entry.summary,
      card: "summary_large_image",
    },
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const index = experience.findIndex((role) => role.slug === slug);
  if (index === -1) notFound();
  return (
    <EntryArticle
      entry={experience[index]}
      next={experience[index + 1] ?? projects[0]}
    />
  );
}
