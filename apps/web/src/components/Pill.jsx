/**
 * Design system: Pill taxonomy
 *  - variant="outline" (default): metadata pill
 *  - variant="soft":   blue soft-action pill (secondary CTA)
 *  - variant="status": outline with colored dot
 */
export default function Pill({
  children,
  variant = "outline",
  dotColor,
  className = "",
  ...props
}) {
  if (variant === "soft") {
    return (
      <span
        className={`bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium inline-flex items-center gap-1.5 ${className}`}
        {...props}
      >
        {children}
      </span>
    );
  }
  if (variant === "status") {
    return (
      <span
        className={`bg-white border border-gray-200 rounded-full px-3 py-1 text-xs text-gray-700 inline-flex items-center gap-1.5 ${className}`}
        {...props}
      >
        <span
          className="inline-block w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: dotColor || "#10B981" }}
        />
        {children}
      </span>
    );
  }
  return (
    <span
      className={`bg-white border border-gray-200 rounded-full px-3 py-1 text-xs text-gray-700 inline-flex items-center gap-1.5 ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
