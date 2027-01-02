import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "./cn"

const badge = cva("inline-block rounded-full border px-1.5 font-sans text-xs leading-[18px] font-semibold", {
  variants: {
    tone: {
      info: "border-info/40 bg-info/15 text-info",
      warning: "border-warning/40 bg-warning/15 text-warning",
      success: "border-success/40 bg-success/15 text-success",
      danger: "border-danger/40 bg-danger/15 text-danger",
    },
  },
})

export type StatusBadgeProps = ComponentProps<"span"> & { tone: NonNullable<VariantProps<typeof badge>["tone"]> }

export function StatusBadge({ tone, className, ...rest }: StatusBadgeProps) {
  return <span data-slot="status-badge" {...rest} className={cn(badge({ tone }), className)} />
}
