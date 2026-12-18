import Image from "next/image";
import Link from "next/link";
import { honours, site } from "../portfolio";
import { ContactForm } from "../components/contact-form";
import { Icon } from "../components/glyph";
import { Sketch } from "../components/sketch";

export const metadata = { title: "About", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <main id="main-content" className="info-page about-page">
      <h1 className="section-heading">
        <Image src={site.avatar} alt="" width={56} height={56} />
        Pranav Thukral
      </h1>
      <div className="about-copy">
        <p>
          I split my time between Waterloo and Toronto. I’m doing a double
          degree in computer science at the University of Waterloo and business
          at Wilfrid Laurier University.
        </p>
        <p>
          I built <Link href="/projects/the-pitch-deck">The Pitch Deck</Link>{" "}
          because finding student competitions meant digging through newsletters
          and dozens of websites. Lately, I’ve been{" "}
          <Link href="/projects/bankingbench">writing bugs on purpose</Link> to
          see which ones my tests miss.
        </p>
        <p>
          Outside of school, I play guitar and competitive badminton. When I’m
          back in Toronto, I like exploring the city, catching live music and
          finding time for a good book.
        </p>
      </div>
      <section className="honours">
        <h2 className="section-heading">Honours</h2>
        <ul className="honours-list">
          {honours.map(({ title, detail }) => (
            <li key={title}>
              <span>{title}</span>
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      </section>
      <section id="contact" aria-labelledby="contact-title">
        <h2 className="section-heading" id="contact-title">
          <Sketch name="plane" /> Say hello
        </h2>
        <p>
          Have a project in mind, a question, or a song I should learn on
          guitar? I’d love to hear from you.
        </p>
        <a className="text-link contact-address" href={`mailto:${site.email}`}>
          {site.email} <Icon name="arrow" />
        </a>
        <ContactForm />
      </section>
    </main>
  );
}
