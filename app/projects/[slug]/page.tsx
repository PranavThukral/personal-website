import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "../../portfolio";
import { EntryArticle } from "../../components/entry-article";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = projects.find((project) => project.slug === slug);
  if (!entry) notFound();
  return {
    title: entry.title,
    description: entry.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: entry.title,
      description: entry.summary,
      url: `/projects/${slug}`,
      type: "article",
    },
    twitter: {
      title: entry.title,
      description: entry.summary,
      card: "summary_large_image",
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();
  return (
    <EntryArticle
      entry={projects[index]}
      next={projects[(index + 1) % projects.length]}
    />
  );
}
