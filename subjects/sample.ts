import { validate, type Course, type Question, type Week } from "./model";

const math = String.raw;
function original(
  topic: string,
  prompt: string,
  solution: string,
  pointer = "Lecture 7",
): Question {
  return {
    topic,
    prompt,
    solution,
    pointer,
    source: pointer === "Lecture 6" ? "six" : "seven",
    kind: "Original practice",
  };
}
const third: Week = {
  id: "week-3",
  label: "Week 3",
  start: "2027-01-18",
  end: "2027-01-24",
  title: "Congruences and modular inverses",
  source: "outline",
  reading: "Algebra notes · 2nd ed. · §§ 3.1–3.2, pp. 41–48",
  lesson: {
    topics: [
      {
        id: "congruences",
        title: "Congruences",
        source: "seven",
        pointer: "Lecture 7 · slides 1–6",
        intuition:
          "Think of a clock with seven positions. Starting at 4, you land on 4 again after any number of full turns. Congruence records where you land, even if you travel backwards.",
        definition: math`For integers $a,b$ and $m>0$, write $a\equiv b\pmod m$ exactly when $m\mid(a-b)$.`,
        example: math`Are $38$ and $-4$ congruent modulo $7$? Subtract the second number from the first. $$38-(-4)=42=6\cdot7.$$ The difference is six full turns, so $38\equiv -4\pmod 7$.`,
        mistake: math`A negative representative is valid. Use $0$ through $m-1$ only when asked for the least nonnegative residue.`,
        exercises: [
          {
            kind: "Assigned",
            source: "reading",
            topic: "congruences",
            pointer: "Algebra notes · 2nd ed. · § 3.1, p. 44, ex. 6",
            prompt: math`Are $73$ and $-11$ congruent modulo $12$? Justify your answer using divisibility.`,
            solution: math`Subtract to get $73-(-11)=84$. Since $84=7\cdot12$, the modulus divides the difference. Thus $73\equiv -11\pmod{12}$.`,
          },
          {
            kind: "Assigned",
            source: "reading",
            topic: "congruences",
            pointer: "Algebra notes · 2nd ed. · § 3.1, p. 44, ex. 9",
            prompt: math`Find the least nonnegative residue of $-53$ modulo $8$.`,
            solution: math`Add seven copies of $8$ to get $-53+56=3$. The difference is divisible by $8$, and $0\le3<8$, so the required residue is $3$.`,
          },
        ],
      },
      {
        id: "inverses",
        title: "Modular inverses",
        source: "seven",
        pointer: "Lecture 7 · slides 7–8",
        intuition:
          "An inverse undoes multiplication. On a clock, that means finding a multiplier that brings the product back to 1.",
        definition: math`An inverse of $a$ modulo $m>1$ is an integer $x$ with $ax\equiv1\pmod m$. One exists exactly when $\gcd(a,m)=1$.`,
        example: math`Modulo $7$, try multiples of $3$. The fifth is $15=2\cdot7+1$, so $5$ is an inverse of $3$.`,
        mistake: math`Check the greatest common divisor before dividing. For example, $2x$ can never leave remainder $1$ modulo $6$.`,
        exercises: [
          original(
            "inverses",
            math`Find an inverse of $4$ modulo $9$.`,
            math`Since $4\cdot7=28=3\cdot9+1$, the product leaves remainder $1$. An inverse is $7$.`,
          ),
        ],
      },
    ],
    quiz: [
      original(
        "congruences",
        math`Find all positive moduli $m>1$ for which $31\equiv7\pmod m$.`,
        math`The difference is $24=2^3\cdot3$. Take every divisor except $1$. The possibilities are $2,3,4,6,8,12,24$.`,
      ),
      original(
        "congruences",
        math`If $a\equiv4\pmod 5$, what is the least nonnegative residue of $3a+2$ modulo $5$?`,
        math`Write $a=5k+4$. Then $3a+2=15k+14=5(3k+2)+4$, so the residue is $4$.`,
      ),
    ],
  },
};
const second: Week = {
  id: "week-2",
  label: "Week 2",
  start: "2027-01-11",
  end: "2027-01-17",
  title: "Divisibility",
  source: "outline",
  reading: "Algebra notes · 2nd ed. · § 2.1, pp. 23–28",
  lesson: {
    topics: [
      {
        id: "divisibility",
        title: "Divisibility",
        pointer: "Lecture 6",
        source: "six",
        intuition: "Counting in whole steps of the divisor must take you exactly to the target.",
        definition: math`For $a\ne 0$, $a\mid b$ means $b=ak$ for an integer $k$.`,
        example: math`Since $-21=7(-3)$, we have $7\mid-21$.`,
        mistake: math`The order matters. $7\mid21$ does not mean $21\mid7$.`,
        exercises: [
          original(
            "divisibility",
            math`Does $6\mid -54$? Give a witness.`,
            math`Yes. Choose $k=-9$ since $6(-9)=-54$.`,
            "Lecture 6",
          ),
        ],
      },
    ],
    quiz: [
      original(
        "divisibility",
        math`If $d\mid a$ and $d\mid b$, prove $d\mid(a-b)$.`,
        math`Write $a=dr$ and $b=ds$ with $r,s$ integers. Then $a-b=d(r-s)$, and $r-s$ is an integer.`,
        "Lecture 6",
      ),
    ],
  },
};
export function sample(scenario: string) {
  const arrived = scenario === "conflict" || scenario === "moved";
  const weeks = structuredClone([second, third]);
  const c: Course = {
    id: "math-135",
    code: "MATH 135",
    name: "Algebra for Honours Mathematics",
    section: "001",
    institution: "Waterloo",
    helpfulLinks: ["outline", "reading", "calendar"],
    sources: [
      {
        id: "outline",
        title: "Course outline",
        evidence:
          "Week 2 covers divisibility. Week 3 covers congruences and modular inverses. Read Algebra notes, second edition, sections 3.1 and 3.2. Complete exercises 6 and 9 on page 44. Look for a sample by January 19 at noon. Reading week runs February 15–21.",
      },
      {
        id: "notice",
        title: "Quiz 3 notice",
        evidence:
          "Quiz 3 is Friday, January 22 at 2:30 pm. Study congruences from Lecture 7. Stop before modular inverses.",
      },
      {
        id: "seven",
        title: "Lecture 7",
        evidence:
          "Slides 1–6 introduce congruences, divisibility of differences and residues. Slides 7–8 introduce the definition of a modular inverse.",
      },
      {
        id: "six",
        title: "Lecture 6",
        evidence: "An integer divides another if the second is an integer multiple of the first.",
      },
      {
        id: "reading",
        title: "Algebra notes",
        evidence:
          "Second edition, page 44. Exercise 6 asks whether 73 and −11 are congruent modulo 12. Exercise 9 asks for the least nonnegative residue of −53 modulo 8.",
      },
      {
        id: "calendar",
        title: "Course calendar",
        evidence:
          "Quiz 3 · January 22, 2:30 pm. Problem set 2 · January 26, 5 pm. All times Eastern.",
      },
      {
        id: "sample",
        title: "Sample quiz folder",
        evidence: arrived
          ? "Sample quiz, question 1. Are 30 and 2 congruent modulo 7? Question 2. Find an inverse of 3 modulo 10."
          : "The course materials do not include an instructor sample.",
      },
    ],
    weeks: [
      ...weeks,
      {
        id: "reading-week",
        label: "Reading week",
        title: "No classes",
        start: "2027-02-15",
        end: "2027-02-21",
        break: true,
        source: "outline",
      },
    ],
    assessments: [
      {
        id: "quiz-3",
        title: "Quiz 3",
        weeks: ["week-3"],
        due: "2027-01-22T14:30:00-05:00",
        source: "notice",
        pointer: "Quiz 3 notice",
        coverage: {
          confirmed: ["Congruences"],
          later: ["Modular inverses"],
          source: "notice",
          pointer: "Quiz 3 notice",
        },
      },
      {
        id: "set-2",
        title: "Problem set 2",
        weeks: ["week-2", "week-3"],
        due: "2027-01-26T17:00:00-05:00",
        source: "calendar",
        pointer: "Course calendar",
      },
    ],
  };
  if (!arrived) weeks[1].lesson!.sampleNote = "The instructor sample has not appeared yet.";
  if (arrived) {
    const lesson = weeks[1].lesson!;
    lesson.sampleSource = "sample";
    lesson.quiz = [
      {
        kind: "Instructor sample",
        topic: "congruences",
        source: "sample",
        pointer: "Sample quiz · Q1",
        prompt: math`Are $30$ and $2$ congruent modulo $7$?`,
        solution: math`Yes. $30-2=28=4\cdot7$, so $7\mid(30-2)$.`,
      },
      {
        kind: "Instructor sample",
        topic: "inverses",
        source: "sample",
        pointer: "Sample quiz · Q2",
        prompt: math`Find an inverse of $3$ modulo $10$.`,
        solution: math`The product $3\cdot7=21$ leaves remainder $1$ modulo $10$, so $7$ works.`,
      },
    ];
    c.assessments[0].conflict = {
      message:
        "Question 2 includes inverses. The notice excludes them. Confirm with the instructor.",
      source: "sample",
      pointer: "Sample quiz · Q2",
    };
  }
  if (scenario === "moved") {
    c.sources.push({
      id: "revision",
      title: "Revised notice",
      evidence: "Quiz 3 moves to Monday, January 25 at 2:30 pm. Coverage is unchanged.",
    });
    c.assessments[0].conflict = {
      message:
        "A new notice moves Quiz 3 to Monday, Jan 25 at 2:30 pm. Confirm the change before dropping Friday.",
      source: "revision",
      pointer: "Revised notice",
      proposed: "2027-01-25T14:30:00-05:00",
    };
  }
  return validate({ term: "winter-2027", title: "Winter 2027", courses: [c] });
}
