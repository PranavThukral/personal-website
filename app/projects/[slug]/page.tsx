import type { Metadata } from "next";
import {
  Networks,
  Pipeline,
  Results,
  Worksheets,
} from "../miscell-demo/architecture";
import {
  Checker,
  Column,
  Cover,
  Downloads,
  Trace,
  Walkthrough,
} from "../miscell-demo/study";
import { RobotDemo } from "../robot-demo";
import { notFound } from "next/navigation";
import { projects } from "../../portfolio";
import { EntryArticle } from "../../components/entry-article";

// One per section of the article, in order.
const extras: Record<string, React.ReactNode[]> = {
  miscell: [
    <Walkthrough key="video" />,
    <Checker key="checker" />,
    <Pipeline key="pipeline" />,
    <Trace key="trace" />,
    <Worksheets key="worksheets" />,
    <Column key="column" />,
    <Networks key="networks" />,
    <Results key="results" />,
    <Downloads key="downloads" />,
  ],
  watonomous: [<RobotDemo key="robot" />],
};

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = projects.find((project) => project.slug === slug);
  if (!entry) notFound();
  const images =
    slug === "miscell" ? ["/miscell/network-share.jpg"] : undefined;
  return {
    title: entry.title,
    description: entry.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: entry.title,
      description: entry.summary,
      url: `/projects/${slug}`,
      type: "article",
      images,
    },
    twitter: {
      title: entry.title,
      description: entry.summary,
      card: "summary_large_image",
      images,
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();
  return (
    <EntryArticle
      cover={
        slug === "miscell" ? (
          <Cover alt={projects[index].imageAlt} />
        ) : undefined
      }
      extras={extras[slug]}
      entry={projects[index]}
      next={projects[(index + 1) % projects.length]}
    />
  );
}
