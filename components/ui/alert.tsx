import { cn } from "@/lib/utils";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "info" | "warning" | "danger" | "success";
  title?: string;
}

export function Alert({ className, variant = "info", title, children, ...props }: AlertProps) {
  const variants = {
    info: "bg-blue-500/10 border-blue-500/30 text-blue-200",
    warning: "bg-amber-500/10 border-amber-500/30 text-amber-200",
    danger: "bg-red-500/10 border-red-500/30 text-red-200",
    success: "bg-green-500/10 border-green-500/30 text-green-200",
  };

  const icons = {
    info: "ℹ",
    warning: "⚠",
    danger: "✕",
    success: "✓",
  };

  return (
    <div
      className={cn(
        "rounded-lg border p-3 text-sm",
        variants[variant],
        className
      )}
      {...props}
    >
      <div className="flex gap-2">
        <span className="flex-shrink-0 font-bold">{icons[variant]}</span>
        <div className="flex flex-col gap-0.5">
          {title && <p className="font-semibold">{title}</p>}
          <div className="opacity-90">{children}</div>
        </div>
      </div>
    </div>
  );
}
