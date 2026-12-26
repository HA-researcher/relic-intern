/** 「あてはまるものに○」の○。選択中の要素（relative）の直下に置く */
export function PenCircle() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      className="pen-circle pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <path
        d="M62 3C32-1 3 6 2 21 1 35 30 39 56 38 82 37 99 30 98 18 97 6 72 1 44 4"
        fill="none"
        vectorEffect="non-scaling-stroke"
        className="stroke-print"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
