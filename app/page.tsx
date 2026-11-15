import Link from "next/link";
import { experience, projects, interests, honours, site } from "./portfolio";
import { EntryCard } from "./components/entry-card";
import { ContactForm } from "./components/contact-form";
import { Icon } from "./components/glyph";
import { ScrollRail } from "./components/scroll-rail";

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
        <ScrollRail
          items={[
            { id: "intro", label: "About me" },
            { id: "experience", label: "Work experience" },
            { id: "projects", label: "Projects" },
            { id: "about", label: "The smaller things & contact" },
          ]}
        />
        <section id="intro" className="intro" aria-labelledby="intro-title">
          <div className="intro-title">
            <h1 id="intro-title">
              CS + Business
              <br />
              at <em>Waterloo.</em>
            </h1>
            <a
              className="text-link resume-link"
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
            >
              Résumé <Icon name="arrow" />
            </a>
          </div>
          <div className="intro-copy">
            <p>
              I’m Pranav. I like building at the intersection of technology and
              business, from AI tools and evaluations to products people use.
            </p>
            <p>
              Previously a software engineer at{" "}
              <Link href="/work/rbc">RBC</Link>. Exploring distributed systems,
              ML, and everything in between.
            </p>
            <p className="intro-invitation">
              Always looking to contribute to fast-moving, diverse teams that
              combine both my interests :)
            </p>
          </div>
        </section>

        <section
          className="portfolio-section"
          id="experience"
          aria-labelledby="experience-title"
        >
          <div className="section-heading">
            <h2 id="experience-title">Work experience</h2>
            <span>Engineering & business</span>
          </div>
          <div className="entry-grid">
            {experience.map((entry) => (
              <EntryCard entry={entry} key={entry.slug} />
            ))}
          </div>
        </section>

        <section
          className="portfolio-section"
          id="projects"
          aria-labelledby="projects-title"
        >
          <div className="section-heading">
            <h2 id="projects-title">Projects</h2>
            <span>A few things I’ve built</span>
          </div>
          <div className="entry-grid">
            {projects.map((entry) => (
              <EntryCard entry={entry} key={entry.slug} />
            ))}
          </div>
        </section>

        <div className="personal-section">
          <section
            className="smaller-section"
            id="about"
            aria-labelledby="smaller-title"
          >
            <h2 id="smaller-title">The smaller things</h2>
            <div className="smaller-content">
              <div className="small-detail">
                <h3>Interests</h3>
                <ul className="interest-list">
                  {interests.map((interest) => (
                    <li key={interest}>{interest}</li>
                  ))}
                </ul>
              </div>
              <div className="small-detail">
                <h3>Honours</h3>
                <ul className="honours-list">
                  {honours.map((honour) => (
                    <li key={honour.title}>
                      <span>{honour.title}</span>
                      <span>{honour.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section
            className="contact-section"
            id="contact"
            aria-labelledby="contact-title"
          >
            <div className="contact-intro">
              <h2 id="contact-title">Reach out</h2>
              <p>
                Something to build, a question, or just a good conversation.
              </p>
              <a
                className="text-link contact-address"
                href={`mailto:${site.email}`}
              >
                {site.email} <Icon name="arrow" />
              </a>
            </div>
            <ContactForm />
          </section>
        </div>
      </main>
    </>
  );
}
