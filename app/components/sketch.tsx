const drawings = {
  case: (
    <>
      <path d="M6 13Q6 11 9 11L32 10Q36 10 36 13L36.5 29Q37 33 33 33L9 34Q5 34 5 30ZM15 11L15.5 8Q15 5 18 5L23 5Q26 5 26 10" />
      <path d="M6 17Q8 21 18 21M23 21Q33 20 36 16M18 19L22.5 19V24L18 24ZM9 24V30L14 30" />
    </>
  ),
  folder: (
    <>
      <path d="M5 31L5 10Q5 7 8 7L16 7L20 11L32 11Q35 11 35 14L35 17M6 32L10 17L38 16L34 31Q20 33 6 32Z" />
      <path d="M12 13L11 16M10 29L13 20L28 19.5M25 6L26 2M31 7L35 4" />
    </>
  ),
  plane: (
    <>
      <path d="M3 18L37 5L25 35L18 26L13 32L13 23ZM13 23L31 10L17 25L13 32M17 25L21 29" />
      <path d="M8 27L5 30M7 35L5 37" />
    </>
  ),
};

export function Sketch({ name }: { name: keyof typeof drawings }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 42 42"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {drawings[name]}
    </svg>
  );
}
