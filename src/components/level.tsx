import { cn } from "@/lib/utils";

const LEVELS = ["Easy", "Medium", "Hard"];

export function Level({ name }: { name: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[13px] font-medium",
        name === "Easy" ? "text-easy" : name === "Medium" ? "text-medium" : "text-hard",
      )}
    >
      <svg width="14" height="13" viewBox="0 0 14 13" aria-hidden>
        {[4, 8, 12].map((h, i) => (
          <rect
            key={i}
            x={5 * i}
            y={13 - h}
            height={h}
            width="3.2"
            rx=".8"
            fill="currentColor"
            opacity={LEVELS.indexOf(name) >= i ? 1 : 0.25}
          />
        ))}
      </svg>
      {name}
    </span>
  );
}
