import { clsx } from "clsx";

interface ProgressProps {
  value: number; // 0–100
  className?: string;
  color?: "blue" | "green" | "yellow" | "red";
}

const colorClasses = {
  blue: "bg-blue-600",
  green: "bg-green-500",
  yellow: "bg-yellow-500",
  red: "bg-red-500",
};

function scoreColor(value: number): "green" | "blue" | "yellow" | "red" {
  if (value >= 80) return "green";
  if (value >= 65) return "blue";
  if (value >= 50) return "yellow";
  return "red";
}

export function Progress({ value, className, color }: ProgressProps) {
  const resolvedColor = color ?? scoreColor(value);
  return (
    <div className={clsx("w-full bg-gray-200 rounded-full h-2", className)}>
      <div
        className={clsx("h-2 rounded-full transition-all duration-500", colorClasses[resolvedColor])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
