import type { ReactNode, SVGProps } from "react";

type IconName = "github" | "linkedin" | "mail" | "arrow" | "back" | "x";

export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    x: (
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.4l8.2-9.4L.8 2h6.5l5.9 7.8L18.9 2Zm-1.1 18h1.7L6.4 3.9H4.6L17.8 20Z" />
    ),
    github: (
      <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.08c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.75 10.75 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.11 2.98a4.33 4.33 0 0 1 1.15 3.02c0 4.32-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.07c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
    ),
    linkedin: (
      <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.75H4.98V9.2h2.95v9.55ZM6.45 7.9a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.3 10.85H15.8V14.1c0-1.1-.02-2.53-1.54-2.53-1.55 0-1.79 1.21-1.79 2.45v4.73H9.52V9.2h2.83v1.3h.04c.4-.75 1.36-1.55 2.8-1.55 3 0 3.56 1.98 3.56 4.55v5.25Z" />
    ),
    mail: (
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m3 6 9 7 9-7" />
      </g>
    ),
    arrow: (
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 18 18 6M6 6h12v12" />
      </g>
    ),
    back: (
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M19 12H5m6-6-6 6 6 6" />
      </g>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
