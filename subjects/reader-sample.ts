import { DateTime } from "luxon";
import { sample } from "./sample";
import { validate, zone, type Assessment, type Course, type Lesson, type Week } from "./model";

// The fictional schedule follows the reader’s current Toronto week.
type Unit = {
  name: string;
  idea: string;
  result: string;
  example: string;
  mistake: string;
  exercise: [string, string];
  quiz: [string, string];
};
type Entry = [dayFromMonday: number, title: string, hour: number, week?: number];
type Subject = {
  id: string;
  code: string;
  name: string;
  institution: string;
  topics: [Unit, Unit];
  events: Entry[];
};
const tex = String.raw;
const subjects: Subject[] = [
  {
    id: "math-137",
    code: "MATH 137",
    name: "Calculus 1 for Honours Mathematics",
    institution: "Waterloo",
    topics: [
      {
        name: "Limits",
        idea: "A limit describes the values a function approaches as its input moves toward a point.",
        result: tex`If the left and right limits both exist and agree, their common value is $\lim_{x\to a} f(x)$.`,
        example: tex`For $x\ne 2$, $(x^2-4)/(x-2)=x+2$. The limit at $2$ is $4$.`,
        mistake: "A missing function value at a point does not rule out a limit there.",
        exercise: [
          tex`Find $\lim_{x\to 3}(x^2-9)/(x-3)$.`,
          tex`Factor out $x-3$ to get $x+3$ away from $3$. The limit is $6$.`,
        ],
        quiz: [
          tex`Does $\lim_{x\to 0}|x|/x$ exist?`,
          tex`No. The left limit is $-1$ and the right limit is $1$.`,
        ],
      },
      {
        name: "Continuity",
        idea: "To check a join in a piecewise function, look at where the two pieces meet and which point is actually filled in.",
        result: tex`A function is continuous at $a$ when $f(a)$ exists and $$\lim_{x\to a}f(x)=f(a).$$`,
        example: tex`Suppose $f(x)=x+3$ for $x\ne 1$ and $f(1)=k$. Both sides approach $4$, so choose $k=4$ for continuity.`,
        mistake: "Equal one-sided limits do not fix an incorrectly assigned function value.",
        exercise: [
          tex`Let $g(x)=(x^2-1)/(x-1)$ for $x\ne1$. Which value of $g(1)$ makes it continuous?`,
          tex`For $x\ne1$, factor the numerator and cancel $x-1$. The limit of $x+1$ is $2$, so set $g(1)=2$.`,
        ],
        quiz: [
          tex`Can a choice of $h(0)$ make $h(x)=|x|/x$ continuous?`,
          tex`No. The left limit is $-1$ and the right limit is $1$, so no common limit exists.`,
        ],
      },
    ],
    events: [
      [-11, "Problem set 1", 17, 1],
      [-4, "Quiz 2", 10, 2],
      [2, "Problem set 2", 17, 3],
      [8, "Quiz 3", 11, 3],
      [15, "Midterm", 14, 3],
    ],
  },
  {
    id: "cs-135",
    code: "CS 135",
    name: "Designing Functional Programs",
    institution: "Waterloo",
    topics: [
      {
        name: "Function composition",
        idea: "Feed the result of one computation into another.",
        result: tex`The composition $(f\circ g)(x)$ evaluates $g(x)$ before applying $f$.`,
        example: tex`If $f(x)=2x$ and $g(x)=x+1$, then $(f\circ g)(3)=2(3+1)=8$.`,
        mistake: "Reversing the order can change the result.",
        exercise: [
          tex`For the same functions, compute $(g\circ f)(3)$.`,
          tex`First double $3$ to get $6$, then add one to get $7$.`,
        ],
        quiz: [
          tex`Write $(f\circ g)(x)$ with $f(x)=x^2$ and $g(x)=x-1$.`,
          tex`Substitute the whole expression for $g(x)$ into $f$, giving $(x-1)^2$.`,
        ],
      },
      {
        name: "Structural recursion",
        idea: "A list is either empty or a first element followed by another list. Use that shape to plan the function.",
        result:
          "Give a result for the empty list. In the nonempty case, combine the first element with a recursive result for the rest.",
        example:
          "Compute the sum of a list of numbers in Racket.\n```\n(define (sum xs)\n  (cond [(empty? xs) 0]\n        [else (+ (first xs)\n                 (sum (rest xs)))]))\n```",
        mistake:
          "Calling the function on the original list makes no progress toward the empty case.",
        exercise: [
          "Trace (sum (list 3 5 2)).",
          tex`The recursive calls reach the empty list, then return $0$, $2$, $7$ and finally $10$.`,
        ],
        quiz: [
          "What should the base case return for the product of a list of numbers?",
          "Return 1. Multiplying by 1 preserves the other factors, including the last element.",
        ],
      },
    ],
    events: [
      [-14, "Lab 1", 16, 1],
      [-7, "Assignment 1", 17, 2],
      [-2, "Lab 2", 16, 2],
      [3, "Assignment 2", 17, 3],
      [10, "Lab 3", 16, 3],
      [17, "Midterm", 13, 3],
    ],
  },
  {
    id: "bu-111",
    code: "BU 111",
    name: "Understanding the Business Environment",
    institution: "Laurier",
    topics: [
      {
        name: "Contribution margin",
        idea: "Each sale contributes something toward fixed costs after its variable costs are paid.",
        result: tex`Unit contribution margin is selling price minus variable cost per unit, $p-v$.`,
        example: tex`A price of $20$ and a variable cost of $8$ leave $12$ per sale.`,
        mistake: "Fixed rent belongs in total costs, not the variable cost of one more unit.",
        exercise: [
          "A ticket sells for 30 dollars and costs 9 dollars to service. Find its contribution.",
          tex`Subtract variable cost from price to obtain $30-9=21$ dollars per ticket.`,
        ],
        quiz: [
          "What changes if the variable cost rises by 2 dollars and the price holds?",
          "Each unit contributes 2 dollars less because the price stays fixed.",
        ],
      },
      {
        name: "Break-even analysis",
        idea: "Before a business earns a profit, the contribution from its sales must cover all fixed costs.",
        result: tex`For fixed costs $F$ and positive unit contribution $p-v$, the break-even quantity is $$q=\frac{F}{p-v}.$$`,
        example: tex`With $900$ in fixed costs and $15$ of contribution per ticket, break-even occurs at $900/15=60$ tickets.`,
        mistake:
          "A fractional threshold must be rounded up when the product is sold in whole units.",
        exercise: [
          "Fixed costs are 800 dollars. Each sale brings in 24 dollars and costs 9 dollars. How many sales cover costs?",
          tex`The contribution is $24-9=15$. Since $800/15$ is just over $53$, at least $54$ sales are needed.`,
        ],
        quiz: [
          "With fixed costs of 600 dollars and a contribution of 10 dollars each, find profit at 85 sales.",
          tex`Total contribution is $85(10)=850$. Subtract $600$ to obtain $250$ dollars of profit.`,
        ],
      },
    ],
    events: [
      [-10, "Case brief", 12, 1],
      [-3, "Quiz 2", 14, 2],
      [1, "Case analysis", 17, 3],
      [7, "Presentation", 9, 3],
      [11, "Quiz 3", 14, 3],
      [23, "Final exam", 9, 3],
    ],
  },
  {
    id: "ec-120",
    code: "EC 120",
    name: "Introduction to Microeconomics",
    institution: "Laurier",
    topics: [
      {
        name: "Market equilibrium",
        idea: "At the market-clearing price, buyers and sellers agree on the quantity traded.",
        result: tex`An equilibrium price $p^*$ satisfies $Q_d(p^*)=Q_s(p^*)$.`,
        example: tex`For $Q_d=20-p$ and $Q_s=p$, solve $20-p=p$ to obtain $p=10$ and $Q=10$.`,
        mistake:
          "Report both price and quantity. Their units differ even when the numbers happen to agree.",
        exercise: [
          tex`Solve $Q_d=30-2p$ and $Q_s=3p$ for the equilibrium.`,
          tex`Equating quantities gives $30=5p$. Thus $p=6$ and $Q=18$.`,
        ],
        quiz: [
          "What happens if quantity demanded exceeds quantity supplied?",
          "A shortage puts upward pressure on price as buyers compete for available units.",
        ],
      },
      {
        name: "Price elasticity of demand",
        idea: "Elasticity compares the percentage change in quantity demanded with the percentage change in price.",
        result: tex`The magnitude of demand elasticity is $$|E_d|=\left|\frac{\%\,\Delta Q_d}{\%\,\Delta P}\right|.$$`,
        example: tex`A $5\%$ price increase that reduces quantity demanded by $10\%$ gives a magnitude of $2$. Demand is elastic.`,
        mistake:
          "Use percentage changes for both variables. A change of five units is not necessarily five percent.",
        exercise: [
          tex`Price falls $4\%$ and quantity demanded rises $2\%$. Classify demand.`,
          tex`The magnitude is $2/4=0.5$, below $1$. Demand is inelastic.`,
        ],
        quiz: [
          tex`Quantity falls by $9\%$ after a $3\%$ price increase. Find the elasticity magnitude.`,
          tex`The magnitude is $9/3=3$, so quantity responds more than proportionally.`,
        ],
      },
    ],
    events: [
      [-9, "Quiz 1", 10, 1],
      [-6, "Problem set 1", 17, 2],
      [0, "Quiz 2", 10, 3],
      [4, "Worksheet", 18, 3],
      [9, "Midterm", 12, 3],
      [21, "Quiz 3", 10, 3],
    ],
  },
];

const firstWeeks: Record<string, Unit> = {
  "math-135": {
    name: "Direct proofs",
    idea: "Start with the hypothesis, write down what its terms mean and transform that information into the conclusion.",
    result: tex`To prove $P\implies Q$ directly, assume $P$ and derive $Q$. An integer $n$ is even when $n=2k$ for some integer $k$.`,
    example: tex`If $n=2k$, then $n^2=4k^2=2(2k^2)$. Since $2k^2$ is an integer, $n^2$ is even.`,
    mistake: "Checking several examples cannot establish a statement about every integer.",
    exercise: [
      "Prove that the sum of two odd integers is even.",
      tex`Write the numbers as $2a+1$ and $2b+1$. Their sum is $2(a+b+1)$, twice an integer.`,
    ],
    quiz: [
      "Show that the product of an even integer and any integer is even.",
      tex`Let $m=2k$ with $k$ an integer. For any integer $n$, $mn=2(kn)$, where $kn$ is an integer.`,
    ],
  },
  "math-137": {
    name: "Domains of functions",
    idea: "Check which inputs make every operation in a formula meaningful.",
    result:
      "For a real-valued square root, the radicand must be nonnegative. A denominator must be nonzero.",
    example: tex`For $\sqrt{x-3}$, solve $x-3\ge0$. The domain is $[3,\infty)$.`,
    mistake: "Check the endpoint separately when the square root is in the denominator.",
    exercise: [
      tex`Find the domain of $1/\sqrt{x+2}$.`,
      tex`The radicand must be positive, so the domain is $(-2,\infty)$.`,
    ],
    quiz: [tex`Find the domain of $\sqrt{4-x}$.`, tex`Solving $4-x\ge0$ gives $(-\infty,4]$.`],
  },
  "cs-135": {
    name: "Evaluating expressions",
    idea: "Treat a nested arithmetic expression as a collection of smaller expressions.",
    result:
      "In Racket, write a function or operator first and its arguments after it inside parentheses.",
    example: "In (+ 4 (* 2 3)), the inner product gives 6. The sum then gives 10.",
    mistake: "The parentheses in a function call are part of the syntax.",
    exercise: ["Evaluate (* 3 (+ 5 2)).", "Add 5 and 2 to get 7. Multiply 7 by 3 to get 21."],
    quiz: [
      "Write an expression for the difference of 12 and the product of 2 and 3.",
      "Use (- 12 (* 2 3)). The product is 6, so the difference is 6.",
    ],
  },
  "bu-111": {
    name: "Fixed and variable costs",
    idea: "Separate costs that respond to output from those that stay constant over the relevant range.",
    result: tex`For fixed cost $F$ and variable cost $v$ per unit, total cost at output $q$ is $F+vq$.`,
    example: tex`A booth costs $80$ to rent. Each print costs $2$ to make, so making $30$ prints costs $80+60=140$.`,
    mistake: "Fixed cost per unit changes with output even if total fixed cost stays the same.",
    exercise: [
      "What does it cost to make 50 prints at the same booth?",
      tex`Total cost is $80+2(50)=180$ dollars.`,
    ],
    quiz: [
      "How much does one extra print cost within the same capacity?",
      "Only the variable cost changes. One more print costs 2 dollars.",
    ],
  },
  "ec-120": {
    name: "Opportunity cost",
    idea: "Using a limited resource for one purpose rules out another use.",
    result: "The opportunity cost of a choice is the value of the best alternative forgone.",
    example:
      "If attending a free lecture means skipping a shift worth 45 dollars, the lost pay is an opportunity cost.",
    mistake: "Do not add together mutually exclusive alternatives.",
    exercise: [
      "Two shifts pay 40 and 55 dollars. You can take at most one. What pay do you give up by studying?",
      "The better available shift pays 55 dollars, so that is the forgone pay.",
    ],
    quiz: [
      "A concert ticket costs 20 dollars and attending means missing a 35-dollar shift. What is the total economic cost?",
      "The ticket and forgone earnings together cost 55 dollars.",
    ],
  },
};

function lessonFor(unit: Unit, n: number): Lesson {
  const source = "notes-" + n,
    pointer = "Course notes · Week " + n;
  const question = ([prompt, solution]: [string, string]) => ({
    topic: "main",
    kind: "Original practice" as const,
    prompt,
    solution,
    source,
    pointer,
  });
  return {
    topics: [
      {
        id: "main",
        title: unit.name,
        source,
        pointer,
        intuition: unit.idea,
        definition: unit.result,
        example: unit.example,
        mistake: unit.mistake,
        exercises: [question(unit.exercise)],
      },
    ],
    quiz: [question(unit.quiz)],
  };
}

export function readerSample(scenario: string, now: Date) {
  const lib = sample(scenario),
    math = lib.courses[0];
  const local = DateTime.fromJSDate(now, { zone });
  const start = local.startOf("week");
  const date = (days: number) => start.plus({ days }).toISODate()!;
  function at(days: number, hour: number, minute = 0) {
    return start.plus({ days }).set({ hour, minute }).toISO({ suppressMilliseconds: true })!;
  }
  const label = (n: number) => start.plus({ days: n }).toFormat("MMM d");
  function schedule(events: Entry[]): Assessment[] {
    return events.map(([offset, title, hour, week]) => ({
      id: title.toLowerCase().replaceAll(" ", "-"),
      title,
      source: "calendar",
      pointer: "Course calendar",
      due: at(offset, hour),
      weeks: week ? ["week-" + week] : [],
    }));
  }
  function setRange(w: Week, offset: number) {
    w.start = date(offset);
    w.end = date(offset + 6);
  }
  setRange(math.weeks[0], -7);
  setRange(math.weeks[1], 0);
  setRange(math.weeks[2], 28);
  math.assessments[0].due = at(4, 14, 30);
  math.assessments[1].due = at(8, 17);
  math.assessments.push(
    ...schedule([
      [-12, "Quiz 1", 10, 1],
      [-5, "Quiz 2", 14, 2],
      [16, "Midterm", 13, 3],
    ]),
  );
  if (scenario === "moved") {
    const conflict = math.assessments[0].conflict!;
    conflict.proposed = at(7, 14, 30);
    conflict.message = `A new notice moves Quiz 3 to Monday, ${label(7)} at 2:30 pm. Confirm the change before dropping Friday.`;
  }
  for (const s of math.sources) {
    if (s.evidence)
      s.evidence = s.evidence
        .replaceAll("January 22", label(4))
        .replaceAll("January 26", label(8))
        .replaceAll("January 19", label(1))
        .replaceAll("January 25", label(7))
        .replaceAll("February 15–21", label(28) + "–" + label(34));
  }
  const extra = subjects.map(({ id, code, name, institution, events, topics }): Course => ({
    id,
    name,
    code,
    institution,
    section: "001",
    helpfulLinks: ["calendar", "notes-3"],
    sources: [
      { id: "calendar", title: "Course calendar" },
      ...topics.map((unit, i) => ({
        id: "notes-" + (i + 2),
        title: "Week " + (i + 2) + " notes",
        evidence: unit.idea,
      })),
    ],
    weeks: topics.map((unit, i) => ({
      id: "week-" + (i + 2),
      label: "Week " + (i + 2),
      title: unit.name,
      start: date(i * 7 - 7),
      end: date(i * 7 - 1),
      source: "notes-" + (i + 2),
      lesson: lessonFor(unit, i + 2),
    })),
    assessments: schedule(events).map((a) => {
      if (a.weeks.length && a.weeks[0] !== "week-1" && /quiz/i.test(a.title)) {
        const i = a.weeks[0] === "week-2" ? 0 : 1;
        a.coverage = {
          confirmed: [topics[i].name],
          later: [],
          source: "calendar",
          pointer: a.title + " entry",
        };
      }
      return a;
    }),
  }));
  for (const course of [math, ...extra]) {
    const first = firstWeeks[course.id];
    course.weeks.unshift({
      id: "week-1",
      label: "Week 1",
      title: first.name,
      source: "notes-1",
      start: date(-14),
      end: date(-8),
      lesson: lessonFor(first, 1),
    });
    course.sources.push({
      id: "notes-1",
      title: "Week 1 notes",
      evidence: first.idea,
    });

    const calendar = course.sources.find((s) => s.id === "calendar")!;
    calendar.evidence = course.assessments
      .map(
        (a) =>
          a.title +
          " · " +
          DateTime.fromISO(a.due!, { zone }).toFormat("MMM d, h:mm a") +
          (a.coverage ? " · " + a.coverage.confirmed.join(", ") : ""),
      )
      .join("\n");
  }
  return validate({ ...lib, courses: [math, ...extra] });
}
