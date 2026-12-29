import { formatDate } from "@/lib/styles";

const W = 340;
const H = 160;
const LEFT = 28; // room for the scale
const PAD = 10;

/** Scores over time. Needs at least two attempts. */
export function ScoreTrend({ attempts }: { attempts: Attempt[] }) {
  const recent = attempts.slice(-12);
  const lowest = Math.min(...recent.map(({ totalScore }) => totalScore));
  const floor = Math.min(50, Math.floor(lowest / 25) * 25);
  const toY = (score: number) => PAD + ((100 - score) / (100 - floor)) * (H - PAD * 2);
  const points = recent.map(({ totalScore }, index) => ({
    x: LEFT + PAD + (index / (recent.length - 1)) * (W - LEFT - PAD * 2),
    y: toY(totalScore),
  }));
  const first = recent[0];
  const last = recent[recent.length - 1];

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Your scores went from ${first.totalScore} to ${last.totalScore} over your last ${recent.length} interviews`}
        className="w-full"
      >
        {[0, 25, 50, 75, 100]
          .filter((score) => score >= floor)
          .map((score) => (
            <g key={score}>
              <line x1={LEFT} x2={W} y1={toY(score)} y2={toY(score)} className="stroke-line" />
              <text
                x={LEFT - 6}
                y={toY(score)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-soft text-[11px]"
              >
                {score}
              </text>
            </g>
          ))}
        <polyline
          points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
          className="fill-none stroke-lilac"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map(({ x, y }, index) => (
          <circle key={recent[index].id} cx={x} cy={y} r={4} className="fill-lilac">
            <title>{`${recent[index].totalScore} on ${formatDate(recent[index].createdAt)}`}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="mt-2 flex justify-between text-sm text-soft">
        <span>{formatDate(first.createdAt)}</span>
        <span>{formatDate(last.createdAt)}</span>
      </figcaption>
    </figure>
  );
}
