import type { SVGProps } from "react";

/** Five-petal sakura blossom used as the brand mark. */
export function SakuraIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
      <g transform="translate(16 16)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg})`}
            d="M0 -1.5 C -4.5 -5 -5 -10.5 -2.2 -13.2 L 0 -11.6 L 2.2 -13.2 C 5 -10.5 4.5 -5 0 -1.5 Z"
            fill="currentColor"
          />
        ))}
        <circle r="2.1" fill="#fff" opacity="0.9" />
      </g>
    </svg>
  );
}
