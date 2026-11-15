export const site = {
  name: "Pranav Thukral",
  url: "https://www.pranavthukral.com",
  email: "pranavthukral.pt@gmail.com",
  github: "https://github.com/PranavThukral",
  avatar: "/github-avatar.png",
  linkedin: "https://www.linkedin.com/in/pranavthukral",
  x: "https://x.com/_pranavthukral",
  resume: "/resume.pdf",
  description:
    "CS + Business at Waterloo. Previously a software engineer at RBC. Exploring distributed systems, ML, and everything in between.",
};

type ArticleSection = { title: string; paragraphs: string[] };

export type Entry = {
  slug: string;
  kind: "work" | "projects";
  title: string;
  subtitle: string;
  summary: string;
  period?: string;
  tools: string[];
  image?: string;
  imageAlt?: string;
  cover?: "rbc" | "foes";
  link?: { label: string; href: string };
  facts: { label: string; value: string }[];
  sections: ArticleSection[];
};

export const experience: Entry[] = [
  {
    slug: "rbc",
    kind: "work",
    title: "RBC",
    subtitle: "Software Engineer Intern",
    summary:
      "LLM-assisted incident tooling for a site reliability engineering team.",
    period: "Jul – Aug 2026",
    tools: ["Python", "TypeScript", "FastAPI", "MongoDB"],
    cover: "rbc",
    facts: [
      { label: "Role", value: "Software Engineer Intern" },
      { label: "Timeline", value: "July – August 2026" },
      { label: "Focus", value: "Site reliability engineering" },
      { label: "Result", value: "68% faster incident lookup" },
    ],
    sections: [
      {
        title: "Making incident information easier to find",
        paragraphs: [
          "In summer 2026, I worked as a software engineer intern at RBC, building LLM-assisted incident tooling for a site reliability engineering team.",
          "The work focused on a practical problem: helping engineers find the information they need during an incident. The tooling reduced incident lookup time by 68%.",
        ],
      },
      {
        title: "At the intersection of software and operations",
        paragraphs: [
          "This experience brought together the parts of engineering that interest me: building useful software, working with AI, and connecting technical work to an operational outcome.",
        ],
      },
    ],
  },
  {
    slug: "foes",
    kind: "work",
    title: "FOES",
    subtitle: "Business Analyst Intern",
    summary: "Private equity research and go-to-market automation.",
    period: "Oct 2025 – Mar 2026",
    tools: ["Market research", "Apollo", "Clay"],
    cover: "foes",
    facts: [
      { label: "Role", value: "Business Analyst Intern" },
      { label: "Timeline", value: "October 2025 – March 2026" },
      { label: "Focus", value: "Private equity research · GTM automation" },
      { label: "Output", value: "75 firms researched · 41-page report" },
    ],
    sections: [
      {
        title: "Research, with something to do next",
        paragraphs: [
          "At FOES, I worked on private equity research and go-to-market automation. My research covered 75 firms and came together in a 41-page report.",
          "Alongside the research, I used Apollo and Clay for go-to-market automation. It was a chance to work across business analysis and the tools that help put that analysis to use.",
        ],
      },
      {
        title: "Why this work interests me",
        paragraphs: [
          "I study both computer science and business because I enjoy moving between the two. This role gave me a business problem to investigate and an opportunity to bring a technical approach to the work around it.",
        ],
      },
    ],
  },
];

export const projects: Entry[] = [
  {
    slug: "the-pitch-deck",
    kind: "projects",
    title: "The Pitch Deck",
    subtitle: "Founder & developer",
    summary: "Matching students with opportunities worth applying to.",
    period: "Aug 2025 – present",
    tools: ["Next.js", "TypeScript", "Sheets API", "LLM"],
    image: "/shots/pitch-deck.jpg",
    imageAlt:
      "The Pitch Deck homepage, featuring its student opportunity finder",
    link: {
      label: "Visit The Pitch Deck",
      href: "https://www.thepitchdeck.ca",
    },
    facts: [
      { label: "Role", value: "Founder & developer" },
      { label: "Timeline", value: "August 2025 – present" },
      { label: "Reach", value: "2,000+ monthly visits" },
      { label: "Recognition", value: "Ingenious+ National Innovation Grant" },
    ],
    sections: [
      {
        title: "Finding the right opportunity",
        paragraphs: [
          "The Pitch Deck helps students find opportunities worth applying to. It brings together opportunities across business, medicine, and engineering, with a scoring algorithm that ranks matches for each student.",
          "I founded the platform in August 2025 and built it with Next.js, TypeScript, the Sheets API, and an LLM integration. It now receives more than 2,000 monthly visits.",
        ],
      },
      {
        title: "From a list to a useful product",
        paragraphs: [
          "The scoring algorithm helps students identify opportunities that fit their interests, making the process of deciding where to apply more personal.",
          "The project received a $1,000 Ingenious+ National Innovation Grant, alongside mentorship and recognition for equity and inclusion.",
        ],
      },
    ],
  },
  {
    slug: "bankingbench",
    kind: "projects",
    title: "BankingBench",
    subtitle: "AI evaluation benchmark",
    summary: "Testing whether AI graders can spot plausible, incorrect code.",
    tools: ["Python", "FastAPI", "PostgreSQL"],
    image: "/shots/bankingbench.jpg",
    imageAlt: "BankingBench dashboard for evaluating synthetic banking tasks",
    link: {
      label: "Explore BankingBench",
      href: "https://bankingbench.vercel.app",
    },
    facts: [
      { label: "Focus", value: "AI evaluation · Banking tasks" },
      { label: "Scope", value: "10 synthetic banking tasks" },
      { label: "Before", value: "20 false positives in 30 grading checks" },
      { label: "After", value: "0 false positives in those checks" },
    ],
    sections: [
      {
        title: "Testing the grader, too",
        paragraphs: [
          "A convincing answer can still be wrong. BankingBench explores that problem through 10 synthetic banking tasks, testing whether graders can be fooled by code that looks plausible but does not correctly solve the task.",
          "The project is built with Python, FastAPI, and PostgreSQL. It focuses on the evaluation layer: the checks used to decide whether a generated solution is actually correct.",
        ],
      },
      {
        title: "Making the checks harder to fool",
        paragraphs: [
          "Across a set of 30 grading checks, false positives fell from 20 to zero.",
          "The tasks use synthetic banking scenarios. The aim is to make grading failures visible and inspectable, so a passing result carries more meaning.",
        ],
      },
    ],
  },
  {
    slug: "threadline",
    kind: "projects",
    title: "Threadline",
    subtitle: "Email assistant",
    summary:
      "From an email thread to source-checked next steps and reply drafts.",
    tools: ["React", "Fastify", "Turso", "Grok"],
    image: "/shots/threadline.jpg",
    imageAlt:
      "Threadline interface for understanding email threads and reviewing reply drafts",
    link: {
      label: "Try Threadline",
      href: "https://threadline-five-rust.vercel.app",
    },
    facts: [
      { label: "Focus", value: "Email threads · AI assistance" },
      { label: "Built with", value: "React · Fastify · Turso · Grok" },
      { label: "Grounding", value: "Source-checked claims" },
      { label: "Sending", value: "Every send reviewed by a person" },
    ],
    sections: [
      {
        title: "Making a thread easier to act on",
        paragraphs: [
          "Threadline reads an email thread, suggests next steps, and drafts replies. It is built with React, Fastify, Turso, and Grok.",
          "The goal is to help with the work between reading an email and deciding what to do: understanding the conversation, identifying a next step, and putting a reply into words.",
        ],
      },
      {
        title: "Keeping a person in the loop",
        paragraphs: [
          "Every claim is checked against its source, and every send is reviewed by a person. The assistant helps prepare the response; the person decides what leaves their inbox.",
          "Those constraints are central to the project. A useful email assistant needs to make it easy to review both what a draft says and where that information came from.",
        ],
      },
    ],
  },
];

export const entries = [...experience, ...projects];

export const interests = [
  "Guitar",
  "Badminton",
  "Reading",
  "Exploring Toronto",
];

export const honours = [
  {
    title: "Waterloo National Mathematics Scholarship",
    detail: "$20,000 · 1 of 15 recipients",
  },
  {
    title: "Ingenious+ National Innovation Grant",
    detail: "$1,000 · The Pitch Deck",
  },
];
