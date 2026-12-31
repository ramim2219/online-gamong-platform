export default function SnakeDigits({ value }: { value: number }) {
  return <span role="img" aria-label={String(value)} className="inline-flex max-w-full items-center justify-center">
    {String(Math.max(0, Math.floor(value))).split("").map((digit, i) =>
      <span key={i} aria-hidden="true" style={{height:"clamp(18px, 4vw, 32px)",width:"clamp(12px, 2.7vw, 23px)",background:`url(/games/snake/ui/digits/digit_${digit}-step8.webp) center/contain no-repeat`}} />
    )}
  </span>;
}
