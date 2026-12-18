import { Sketch } from "./components/sketch";
import { experience, projects, site } from "./portfolio";
import { EntryCard } from "./components/entry-card";

export const metadata = { alternates: { canonical: "/" } };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  description: site.description,
  email: `mailto:${site.email}`,
  sameAs: [site.linkedin, site.github, site.x],
  affiliation: [
    { "@type": "CollegeOrUniversity", name: "University of Waterloo" },
    { "@type": "CollegeOrUniversity", name: "Wilfrid Laurier University" },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main id="main-content" className="home-main">
        <h1 className="sr-only">Pranav Thukral’s portfolio</h1>
        <section id="experience" aria-labelledby="experience-title">
          <h2 className="section-heading" id="experience-title">
            <Sketch name="case" /> Experience
          </h2>
          {experience.map((entry) => (
            <EntryCard entry={entry} key={entry.slug} />
          ))}
        </section>
        <section id="projects" aria-labelledby="projects-title">
          <h2 className="section-heading" id="projects-title">
            <Sketch name="folder" /> Projects
          </h2>
          <div className="entry-grid">
            {projects.map((entry) => (
              <EntryCard entry={entry} key={entry.slug} />
            ))}
          </div>
        </section>
        <footer className="gallery-footer">
          <a href={site.github}>More on GitHub ↗</a>
          <a href="#main-content">Back to top ↑</a>
        </footer>
      </main>
    </>
  );
}
