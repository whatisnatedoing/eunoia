/** The Eunoia mark: an open, tilted "e". Follows the text colour. */
export default function Mark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g transform="rotate(-18 32 32)">
        <path
          d="M54.00 32.00A22 22 0 1 0 47.56 47.56M10.00 32.00H54.00"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}
