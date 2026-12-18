import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      // Faintly tinted by the current area so loading pages already "feel" like their section
      className={cn("animate-pulse rounded-md bg-[color-mix(in_oklab,var(--area)_8%,var(--muted))]", className)}
      {...props}
    />
  )
}

export { Skeleton }
