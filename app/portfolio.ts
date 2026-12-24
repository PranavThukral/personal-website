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
    "I study computer science at Waterloo and business at Laurier. I built incident response tools at RBC and researched private equity firms at FOES.",
};

type ArticleSection = { title: string; paragraphs: string[] };

export type Entry = {
  slug: string;
  kind: "work" | "projects";
  title: string;
  subtitle: string;
  caption?: string;
  teaser?: string;
  summary: string;
  period?: string;
  tools: string[];
  image?: string;
  imageAlt?: string;
  cover?: "rbc" | "foes";
  link?: { label: string; href: string };
  repository?: string;
  facts: { label: string; value: string }[];
  sections: ArticleSection[];
  /** What changed since the project first went up, newest first. */
  changes?: { date: string; items: string[] }[];
};

export const experience: Entry[] = [
  {
    slug: "rbc",
    kind: "work",
    title: "RBC",
    subtitle: "Software Engineer Intern",
    teaser: "Built a search tool that cut incident lookup time by 68%.",
    summary:
      "LLM-assisted incident tooling for a site reliability engineering team.",
    period: "Jul – Aug 2026",
    tools: ["Python", "TypeScript", "FastAPI", "MongoDB"],
    cover: "rbc",
    facts: [
      { label: "Role", value: "Software Engineer Intern" },
      { label: "Timeline", value: "July – August 2026" },
      { label: "Focus", value: "Site reliability engineering" },
      { label: "Result", value: "68% less time spent looking up incidents" },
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
    teaser:
      "Researched 75 private equity firms and automated outreach workflows.",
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
    slug: "miscell",
    kind: "projects",
    title: "Miscell",
    subtitle: "Spreadsheet checker trained in Excel",
    summary:
      "A small neural network that finds mistakes in spreadsheets. I trained it inside Excel, using nothing but formulas for the math.",
    period: "Dec 2026",
    tools: ["Excel", "Python", "NumPy", "PowerShell"],
    image: "/miscell/network.jpg",
    imageAlt:
      "All 3,264 connections in the network, green for positive and red for negative",
    repository: "https://github.com/PranavThukral/Miscell",
    facts: [
      { label: "Network", value: "101 inputs, 32 neurons, 1 output" },
      { label: "Size", value: "3,297 parameters, each one an Excel cell" },
      { label: "Training", value: "11,024 steps, all calculated by Excel" },
      {
        label: "Practice data",
        value:
          "10,544 spreadsheets I broke on purpose, then 41 with real mistakes",
      },
    ],
    sections: [
      {
        title: "What it is",
        paragraphs: [
          "Miscell checks spreadsheets for mistakes. You give it an Excel file, and it gives you a list of the cells that look wrong, with the most suspicious ones at the top.",
          "It mainly looks for easy-to-make mistakes, such as a plus that should be a minus, a total that stops a row early, or a number typed where a formula should be.",
          "The whole network lives in an Excel workbook, where every weight is a cell and every neuron is a formula. The following video shows the training process and how it checks a spreadsheet filled with errors.",
        ],
      },
      {
        title: "Check a spreadsheet",
        paragraphs: [
          "Try it on one of your own, or start with one of mine. This is the same Python and the same trained network, running inside your browser.",
        ],
      },
      {
        title: "Architecture",
        paragraphs: [
          "Miscell has two parts. The first is Python code that reads a cell and describes it with 101 numbers. The second is a neural network that turns those 101 numbers into one score between 0 and 1. The higher the score, the more suspicious the cell.",
          "The network itself consists of 101 inputs, one hidden layer of 32 neurons, and one output. That size lets it all fit in one spreadsheet.",
          "Here’s what happens to one cell, H4, which adds two numbers when it should subtract them:",
        ],
      },
      {
        title: "The 101 inputs",
        paragraphs: [
          "While the network cannot actually read the formula, it sees answers to 101 questions about the cell, and a lot of them come down to the same thing: does this cell match the ones around it?",
          "I picked the questions, and training worked out how much each one matters. Switch between the three versions of H4 to see how the answers change the score.",
        ],
      },
      {
        title: "Backprop in Excel",
        paragraphs: [
          "To train a neural network, you show it some examples, measure how wrong it was, and nudge every weight so it’s a little less wrong next time. A library usually does that for you, but here, each step is its own worksheet and Excel formulas do all the math.",
          "A short script copies the new weights back in, loads the next 32 examples and goes again.",
        ],
      },
      {
        title: "Where it breaks",
        paragraphs: [
          "Miscell looks for cells that don’t match their neighbours. That works when one cell is wrong. It doesn’t work when they’re all wrong in the same way.",
          "In this table, Change should be this year minus last year. With one wrong sign, six rows subtract and one adds, so the odd one out is easy to find. Now make the whole column wrong. Every row adds, so they all match again, and Miscell doesn’t catch any of them.",
        ],
      },
      {
        title: "Two more networks",
        paragraphs: [
          "I trained two more networks to catch copied mistakes like that. Neither one solved it on real spreadsheets.",
        ],
      },
      {
        title: "Results",
        paragraphs: [
          "I tested Miscell on real spreadsheets where people had already found the mistakes.",
        ],
      },
      {
        title: "Run it yourself",
        paragraphs: [
          "The download has the full app, all three networks and the workbook that trains them. Unzip it and open Start here.html. You’ll need Python 3.11 or newer.",
        ],
      },
    ],
    changes: [
      {
        date: "December 2026",
        items: [
          "You can check a spreadsheet right on this page, without installing anything or uploading your file.",
          "The results now say how much one spreadsheet contributed to them.",
        ],
      },
    ],
  },
  {
    slug: "the-pitch-deck",
    kind: "projects",
    title: "The Pitch Deck",
    subtitle: "Founder & developer",
    caption: "Student opportunity finder",
    summary:
      "A student opportunity platform bringing competitions and programs in business, medicine, and engineering into one place. A personalized finder and AI assistant help students turn a long list of possibilities into a shortlist worth applying to.",
    period: "Aug 2025 – present",
    tools: ["Next.js", "TypeScript", "Sheets API", "LLM"],
    image: "/shots/pitch-deck.jpg",
    imageAlt:
      "The Pitch Deck homepage, featuring its student opportunity finder",
    link: {
      label: "Visit The Pitch Deck",
      href: "https://www.thepitchdeck.ca",
    },
    repository: "https://github.com/PranavThukral/PitchDeck",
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
          "Finding a competition or program often means jumping between school newsletters, organization websites, and scattered lists. I founded The Pitch Deck in August 2025 to bring those opportunities into one place, with dedicated collections for business, medicine, and engineering.",
          "Students can browse opportunities directly or use the personalized finder. A short quiz captures their interests and goals, then a scoring algorithm ranks competitions and programs to help them decide where to spend their time.",
        ],
      },
      {
        title: "Building the platform",
        paragraphs: [
          "The application uses Next.js and TypeScript, with the Google Sheets API supplying opportunity data. A contextual AI assistant helps students navigate the platform and ask about opportunities, deadlines, and applications.",
          "Student dashboards support saved opportunities, while organizers can submit listings for approval. Bringing discovery, matching, and submissions together makes the platform useful beyond a single visit.",
        ],
      },
      {
        title: "Taking it beyond a side project",
        paragraphs: [
          "The platform has grown to more than 2,000 monthly visits. Building for students has meant thinking about both the software and the practical question behind it: can someone find an opportunity that actually fits them?",
          "The Pitch Deck received a $1,000 Ingenious+ National Innovation Grant, alongside mentorship and recognition for equity and inclusion.",
        ],
      },
    ],
  },
  {
    slug: "coin",
    kind: "projects",
    title: "Coin",
    subtitle: "AI money agent",
    summary:
      "An AI money agent that answers questions across your accounts and proposes transfers, payments and trades at real stock prices. Nine rules in TypeScript, your approval and a 60-second undo window stand between the model and any action. The accounts and the money are made up.",
    tools: ["Next.js", "TypeScript", "PostgreSQL", "OpenAI"],
    image: "/shots/coin.jpg",
    imageAlt:
      "Coin showing Shopify’s price over the past year, with its chat panel alongside",
    link: {
      label: "Try the Coin demo",
      href: "https://askcoin.vercel.app/demo",
    },
    repository: "https://github.com/PranavThukral/coin",
    facts: [
      { label: "Focus", value: "AI agents · Personal finance" },
      { label: "Action checks", value: "9 deterministic rules in TypeScript" },
      {
        label: "Verification",
        value: "668 automated tests · 40-request evaluation",
      },
      {
        label: "Data",
        value: "Made-up accounts and money, real stock and ETF prices",
      },
    ],
    sections: [
      {
        title: "One conversation across your accounts",
        paragraphs: [
          "Coin explores what a conversational interface to personal finance could look like. It reads synthetic chequing, savings, TFSA, RRSP, investment, and credit-card accounts, then answers questions with short explanations and charts calculated in code.",
          "Beyond answering questions, the agent can propose transfers, bill payments, e-transfers, and trades. The project is built with Next.js, TypeScript, PostgreSQL, and OpenAI, with a scripted demo that visitors can explore without an API key.",
        ],
      },
      {
        title: "The model proposes. Code decides.",
        paragraphs: [
          "Every proposal passes through nine deterministic rules before an approval card can appear. The checks cover explicit user intent, supported actions, saved payees, new-recipient limits, available funds, daily limits, contribution room, trade limits, and whether the proposal matches the original request.",
          "Approval starts a 60-second undo window. Before execution, the rules run again under database locks so a change in balances or another concurrent action cannot bypass the checks. Transaction notes, payee names, and other account data are treated as untrusted input, never as permission to act.",
        ],
      },
      {
        title: "Trading at real prices",
        paragraphs: [
          "You can search stocks and ETFs listed in the US or Toronto, look at their price and history, and place a practice order. Use the order ticket, or just ask Coin.",
          "Every order remembers the price when you asked, when you approved and when it filled, so you can see what the wait cost you. A trade needs a price less than a minute old, and if it moves more than 2% against you during the undo window, the order stops instead of filling.",
        ],
      },
      {
        title: "Is the agent actually helping?",
        paragraphs: [
          "A report card keeps track. It shows how many of Coin’s proposals were approved, undone or blocked, and which replies people found helpful. For purchases, the order tracker also shows what the same money would have made in a global stock ETF.",
          "It also measures the wait. Every reply shows how long the first word took, and how much of the time went to the model and to Coin’s own lookups.",
        ],
      },
      {
        title: "Testing the boundaries",
        paragraphs: [
          "The repository includes 668 automated tests spanning the rules, execution races, session recovery, tools, agent loop, serialization, and scripted demo. A separate 40-request evaluation exercises the real chat endpoint with questions, valid actions, blocked actions, ambiguous requests, and planted prompt injections.",
          "The latest recorded evaluation reports 40 of 40 correct outcomes and no unsafe actions proposed, shown, or executed in that set. I ran it before adding real prices, and those results describe the tested cases, not every possible request.",
          "On the landing page you can try to get past the rules yourself, with six proposals from a model that has been misled. Coin has no bank connection and does not provide financial advice.",
        ],
      },
    ],
    changes: [
      {
        date: "December 2026",
        items: [
          "Real prices for US and Toronto stocks and ETFs, with search, history and an order ticket.",
          "You can revise a transfer before approving it and pick up the conversation after a reload.",
          "An order tracker that follows each trade from the question to the fill, and shows what it’s worth now.",
          "A report card for the agent, with thumbs up or down on every reply and the time each one took.",
          "Orders stop when the price is out of date or moves too far.",
          "A playground on the landing page where you can try to break the rules.",
        ],
      },
    ],
  },
  {
    slug: "bankingbench",
    kind: "projects",
    title: "BankingBench",
    subtitle: "Benchmark for code graders",
    summary:
      "Ten synthetic banking coding tasks that put the graders themselves to the test. Reference solutions, alternative implementations, and plausible bugs expose weak checks; hardened graders reduced accepted wrong solutions from 20 of 30 to zero in the measured set.",
    tools: ["Python", "FastAPI", "PostgreSQL"],
    image: "/shots/bankingbench-graders.jpg",
    imageAlt:
      "BankingBench comparing the bugs missed by the first and hardened tests",
    link: {
      label: "Explore BankingBench",
      href: "https://bankingbench.vercel.app",
    },
    repository: "https://github.com/PranavThukral/bankingbench",
    facts: [
      { label: "Focus", value: "AI evaluation · Banking tasks" },
      { label: "Scope", value: "10 synthetic banking tasks" },
      { label: "Before", value: "20 of 30 wrong solutions accepted" },
      { label: "After", value: "0 of 30 wrong solutions accepted" },
    ],
    sections: [
      {
        title: "Testing the grader, too",
        paragraphs: [
          "A passing test suite is only useful if it catches the mistakes that matter. BankingBench is a collection of 10 synthetic banking coding tasks covering payment retries, interest accrual, foreign exchange, reconciliation, double-entry ledgers, card holds, statements, refunds, fees, and batch-file validation.",
          "Each task includes a starter, a reference solution, a structurally different correct solution, and three plausible wrong implementations. A first-draft grader is committed before its hardened replacement, making it possible to inspect what the original checks missed and how they were improved.",
        ],
      },
      {
        title: "Making the checks harder to fool",
        paragraphs: [
          "The first-draft graders accepted 20 of 30 wrong solutions and one untouched starter. After hardening, those figures fell to zero, while all 20 correct implementations continued to pass. The failures and fixes are recorded in a hardening log alongside the results report.",
          "A separate review initially exposed another gap: the hardened graders rejected only 6 of 44 independently written wrong solutions. After those cases informed further changes, the expanded wrong-solution set was fully rejected. That later result measures the revised checks on cases used during hardening, rather than unseen performance.",
        ],
      },
      {
        title: "Making the results inspectable",
        paragraphs: [
          "You can play the grader. The site gives you nine of the faulty solutions, and you pick inputs that might catch them. My own first-draft tests caught two of the nine.",
          "You can also search by task or tool, filter by difficulty, and open the test results for any solution. The Python harness runs solutions in fresh workspaces, with fresh PostgreSQL databases for the tasks that need them, and generates an offline HTML report. Tasks also export to the Harbor format, with oracle checks for the reference solution and untouched starter.",
          "The benchmark uses author-written, synthetic scenarios; no model has been evaluated on the task set yet. Its contribution is a reproducible way to examine grader quality and failure modes, with explicit limits around test coverage and execution isolation.",
        ],
      },
    ],
    changes: [
      {
        date: "December 2026",
        items: [
          "A new game, “Can you catch them?”, where you test nine faulty solutions and compare your score with mine.",
          "The site and its report have a new look in navy and orange.",
          "The harness tests now run on every push.",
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
      "An email workbench that turns long threads into actionable overviews, source-linked next steps, and reply drafts based on your notes. Review the evidence, update the wording, and copy a response when it is ready, with example scenarios and live AI support.",
    tools: ["React", "Fastify", "Turso", "Grok"],
    image: "/shots/threadline-queue.jpg",
    imageAlt:
      "Threadline highlighting two interview requests beside the original email",
    link: {
      label: "Try Threadline",
      href: "https://threadline-five-rust.vercel.app",
    },
    repository: "https://github.com/PranavThukral/Threadline",
    facts: [
      { label: "Focus", value: "Email threads · AI assistance" },
      { label: "Built with", value: "React · Fastify · Turso · Grok" },
      { label: "Grounding", value: "Citations linked to exact source text" },
      { label: "Workflow", value: "Draft, edit, review, and copy" },
    ],
    sections: [
      {
        title: "Making a thread easier to act on",
        paragraphs: [
          "Threadline groups mail by what needs a reply, what’s waiting on someone else, and what’s done. You can expand the whole conversation or collapse older messages to focus on the latest reply.",
          "Overviews surface requests, open questions, commitments, dates, and suggested next actions. Numbered citations expand and highlight the exact source text, so you can inspect the evidence behind an interpretation instead of relying on a summary alone.",
          "The Due view puts every dated request and reminder on a two-week calendar, which you can download into your own. If a thread leaves a date open, Threadline asks you to confirm it instead of guessing.",
        ],
      },
      {
        title: "Drafting from what you actually know",
        paragraphs: [
          "Reply drafting starts with notes: supply your availability, facts, or questions, then generate a response, edit it, review it, and copy it. Changing the notes makes the previous draft require an update, and current instructions take precedence over earlier availability.",
          "The application does not connect to an inbox or send email. That keeps the product focused on understanding, evidence, and preparing a response that a person can review before using elsewhere.",
        ],
      },
      {
        title: "A useful demo, with a live path",
        paragraphs: [
          "Ten bundled scenarios and an appended-reply scenario demonstrate the workflow without an API key. Visitors can also enter a new incoming message and use the configured live model for an overview and reply generation.",
          "React and TypeScript power the interface, Fastify serves the API, Turso stores shared session data, and Grok supplies live AI responses. Source-version tracking flags outdated follow-ups, while provider failures preserve reply notes and offer an explicit retry.",
        ],
      },
    ],
    changes: [
      {
        date: "December 2026",
        items: [
          "A Due view with everything that has a date on it, and a calendar file to download.",
          "The example emails appear right away, instead of after the server wakes up.",
        ],
      },
    ],
  },
  {
    slug: "execution-lab",
    kind: "projects",
    title: "Execution Lab",
    subtitle: "Stock order simulator",
    summary:
      "A simulator that replays one stock order three ways, then runs it over 2,000 made-up days to check whether the winner was good or just lucky.",
    tools: ["TypeScript", "React", "Python", "FastAPI"],
    image: "/shots/execution-lab.jpg",
    imageAlt:
      "Execution Lab showing a simulated hour of prices and volume above the three order presets",
    link: {
      label: "Try Execution Lab",
      href: "https://execution-lab-three.vercel.app/",
    },
    repository: "https://github.com/PranavThukral/execution-lab",
    facts: [
      { label: "Schedules", value: "Immediate, TWAP and forecast-volume VWAP" },
      {
        label: "Demo data",
        value: "2,340 synthetic minutes across six trading sessions",
      },
      {
        label: "Risk",
        value: "2,000 simulated days, checked against exact formulas",
      },
      { label: "Outputs", value: "Linked charts and per-minute fills" },
    ],
    sections: [
      {
        title: "One order, three schedules",
        paragraphs: [
          "If I have an hour to buy 50,000 shares, what happens if I wait? Execution Lab runs the same order against the same price and volume history three times. One strategy tries to fill immediately, one divides the order evenly over time, and one follows a volume forecast based on earlier sessions.",
          "The simulation caps the number of shares each minute can absorb. I track how many shares actually traded alongside the cost of the order, including any shares left over.",
        ],
      },
      {
        title: "When timing stops mattering",
        paragraphs: [
          "In the baseline example, prices rise while the simulated buyer is trading. Buying immediately has the lowest shortfall in that replay. Switching to a sell order changes the picture because later sales benefit from the higher prices.",
          "My favourite example is the liquidity squeeze. All three schedules manage to fill exactly 57,925 of 200,000 shares. In that scenario, the volume limit matters more than how the order is split.",
          "The demo opens with a recorded baseline. Move along the chart to inspect the simulated price and volume for each minute, then run another scenario to compare modeled costs and export the fills.",
        ],
      },
      {
        title: "Would it win again?",
        paragraphs: [
          "One replayed day can’t tell a good schedule from a lucky one. In the baseline the price rises, so buying first was always going to look smart.",
          "So the same three schedules also run over 2,000 simulated days with no trend in the price. Buying immediately is the cheapest on 46% of them, but it costs more on average: 4.6 basis points, against 2.8 for the volume forecast. What you get for the extra cost is a narrower range of outcomes.",
          "You can make the market calmer or wilder, or pick a cost you’d hate to pay and see how often each schedule goes over it. The averages come from exact formulas, and the tests check the simulation against them. Real prices jump and react to orders, and none of that is in here.",
        ],
      },
    ],
    changes: [
      {
        date: "December 2026",
        items: [
          "A risk panel that runs each comparison over 2,000 simulated days.",
          "A chart of the choice between trading fast and waiting, based on the Almgren-Chriss model.",
          "A link for every comparison, so you can share one.",
          "New colours that make the three schedules easier to tell apart.",
        ],
      },
    ],
  },
  {
    slug: "watonomous",
    kind: "projects",
    title: "WATonomous",
    subtitle: "Robot navigation",
    summary:
      "For the WATonomous autonomous systems training assignment, I built a ROS 2 pipeline that helps a simulated robot map its surroundings, plan a route and follow it.",
    tools: ["C++", "ROS 2", "WebAssembly", "Docker", "Gazebo"],
    repository: "https://github.com/PranavThukral/wato_asd_training",
    facts: [
      { label: "Setting", value: "Simulated mobile robot" },
      { label: "Planning", value: "Eight-direction A* search" },
      { label: "Control", value: "Pure Pursuit" },
      {
        label: "Tested",
        value: "61 of 64 five-stop trips finished, without touching anything",
      },
    ],
    sections: [
      {
        title: "Drive it yourself",
        paragraphs: [
          "This is the robot’s own C++, compiled to run in your browser. Click somewhere to send it there. You can also drop a box in its way, or cover its lidar and see what it does.",
        ],
      },
      {
        title: "From a scan to a route",
        paragraphs: [
          "A lidar scan tells the robot what it can see right now. I wanted it to keep track of places it had already seen, even after it turned a corner.",
          "The first two ROS 2 nodes turn the scan into a grid of free, occupied and unknown space, then line that grid up with earlier observations using the robot’s position at the time of the scan. The planner runs A* over the accumulated map, leaving room for the chassis and giving unexplored cells a higher cost.",
        ],
      },
      {
        title: "Following the route",
        paragraphs: [
          "A route is a series of points. The controller has to turn those points into speeds and steering commands. I used Pure Pursuit to aim toward a point ahead of the robot and rotate in place when it was facing too far away from the path.",
          "Before sending a command, the controller checks that nothing the lidar can see will touch the robot, including its back end as it turns or reverses. If the map, path or sensor readings are stale, it sends a stop command.",
        ],
      },
      {
        title: "Getting stuck",
        paragraphs: [
          "Running the robot outside Gazebo made it quick enough to test properly. I sent it to five random places in a row, 64 times over. It never hit anything, but it only finished one of those trips. The rest of the time it got stuck on the way.",
          "The planner and the controller disagreed. They both kept the same distance from walls, so the smallest wobble left the robot somewhere the controller wouldn’t move from. The controller also steered as if the robot turned about its lidar, which actually sits 1.3 metres in front of the wheels.",
          "With those fixed, it finishes 61 of the 64 trips. The other three end in corridors too narrow for it to turn around in. This simulation is simpler than Gazebo, with no wheel slip and a perfect lidar, and I haven’t repeated the test there yet.",
        ],
      },
    ],
    changes: [
      {
        date: "December 2026",
        items: [
          "You can drive the robot on this page.",
          "It rarely gets stuck on the way to a goal anymore.",
          "It looks behind itself before backing out of a tight spot.",
          "The navigation has its own tests, which run without ROS.",
        ],
      },
    ],
  },
];

export const entries = [...experience, ...projects];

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
