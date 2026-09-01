import { cn } from "@/lib/utils";

type IndeterminateProgressProps = {
  className?: string;
  active?: boolean;
};

function IndeterminateProgress({
  className,
  active = true,
}: IndeterminateProgressProps) {
  return (
    <div
      data-slot="indeterminate-progress"
      className={cn(
        "bg-primary/20 relative h-3 w-full overflow-hidden rounded-full",
        className
      )}
    >
      {active && (
        <div
          data-slot="indeterminate-progress-indicator"
          className="bg-primary absolute top-0 left-0 h-full w-[40%] animate-splash-indeterminate"
        />
      )}
    </div>
  );
}

export { IndeterminateProgress };
