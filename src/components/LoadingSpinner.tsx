import { Flower2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type SpinnerSize = "sm" | "md" | "lg" | "xl";
export type SpinnerVariant = "default" | "flower" | "dots" | "pulse";

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  label?: string;
  className?: string;
  fullScreen?: boolean;
}

const sizeClasses: Record<SpinnerSize, { container: string; text: string }> = {
  sm: { container: "w-6 h-6", text: "text-xs" },
  md: { container: "w-10 h-10", text: "text-sm" },
  lg: { container: "w-16 h-16", text: "text-base" },
  xl: { container: "w-24 h-24", text: "text-lg" },
};

function FlowerSpinner({ size }: { size: SpinnerSize }) {
  const classes = sizeClasses[size];
  return (
    <div className={cn("relative", classes.container)}>
      <div className="absolute inset-0 rounded-full border-3 border-rose-100" />
      <div className="absolute inset-0 rounded-full border-3 border-transparent border-t-rose-500 border-r-rose-400 animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Flower2
          className={cn(
            "text-rose-500 animate-pulse",
            size === "sm" && "w-3 h-3",
            size === "md" && "w-5 h-5",
            size === "lg" && "w-8 h-8",
            size === "xl" && "w-12 h-12"
          )}
        />
      </div>
    </div>
  );
}

function DefaultSpinner({ size }: { size: SpinnerSize }) {
  const classes = sizeClasses[size];
  return (
    <div className={cn("relative", classes.container)}>
      <div className="absolute inset-0 rounded-full border-3 border-cream-200" />
      <div className="absolute inset-0 rounded-full border-3 border-transparent border-t-rose-500 border-r-leaf-500 border-b-gold-500 animate-spin" />
    </div>
  );
}

function DotsSpinner({ size }: { size: SpinnerSize }) {
  const dotSize =
    size === "sm"
      ? "w-1.5 h-1.5"
      : size === "md"
      ? "w-2.5 h-2.5"
      : size === "lg"
      ? "w-3.5 h-3.5"
      : "w-5 h-5";

  return (
    <div className="flex items-center gap-2">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={cn(
            dotSize,
            "rounded-full bg-gradient-to-br from-rose-400 to-rose-600",
            "animate-bounce"
          )}
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}

function PulseSpinner({ size }: { size: SpinnerSize }) {
  const classes = sizeClasses[size];
  return (
    <div className={cn("relative", classes.container)}>
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 animate-ping opacity-30" />
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center">
        <Flower2
          className={cn(
            "text-white",
            size === "sm" && "w-3 h-3",
            size === "md" && "w-5 h-5",
            size === "lg" && "w-8 h-8",
            size === "xl" && "w-12 h-12"
          )}
        />
      </div>
    </div>
  );
}

export default function LoadingSpinner({
  size = "md",
  variant = "flower",
  label,
  className,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const classes = sizeClasses[size];

  const content = (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 animate-fade-in",
        fullScreen && "min-h-[400px]",
        className
      )}
    >
      {variant === "default" && <DefaultSpinner size={size} />}
      {variant === "flower" && <FlowerSpinner size={size} />}
      {variant === "dots" && <DotsSpinner size={size} />}
      {variant === "pulse" && <PulseSpinner size={size} />}

      {label && (
        <p
          className={cn(
            "font-medium text-gray-500",
            classes.text,
            "animate-pulse"
          )}
        >
          {label}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-cream-50/80 backdrop-blur-sm flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
