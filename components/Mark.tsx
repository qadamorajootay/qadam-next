/** The Q and staircase from the brand kit. */
export default function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="236 329 368 366" aria-hidden="true">
      <circle className="ring" cx="386" cy="479.5" r="118.5" fill="none" stroke="#F4F0E4" strokeWidth="55" pathLength="1" />
      <path className="steps" fill="#FF8A4C" d="M402 513h92v67h63v67h42v43h-85v-67h-63v-67h-49z" />
    </svg>
  );
}
