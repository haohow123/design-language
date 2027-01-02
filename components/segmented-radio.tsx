import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "./cn"

const group = cva("inline-grid auto-cols-fr grid-flow-col border border-rim bg-slot", {
  variants: {
    size: {
      default: "gap-1 rounded-lg p-1 text-sm",
      sm: "h-6 gap-0.5 rounded-md p-0.5 text-xs",
    },
  },
  defaultVariants: { size: "default" },
})

const option = cva(
  "flex cursor-pointer items-center justify-center font-medium whitespace-nowrap not-has-disabled:hover:bg-hover has-checked:bg-selected has-checked:text-on-selected has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-highlight has-disabled:cursor-default has-disabled:opacity-50",
  {
    variants: {
      size: {
        default: "rounded-md px-3 py-1",
        sm: "rounded-sm px-2",
      },
    },
    defaultVariants: { size: "default" },
  },
)

type GroupName = { "aria-label": string; "aria-labelledby"?: string } | { "aria-label"?: string; "aria-labelledby": string }

export type SegmentedRadioProps<Value extends string> = Omit<ComponentProps<"div">, "onChange" | "children" | "role" | "aria-label" | "aria-labelledby"> &
  GroupName &
  VariantProps<typeof group> & {
    name: string
    options: readonly { value: Value; label: ReactNode; disabled?: boolean }[]
    value: Value | undefined
    onChange: (value: Value) => void
    classNames?: { option?: string }
  }

export function SegmentedRadio<Value extends string>({
  name,
  options,
  value: current,
  onChange,
  size,
  className,
  classNames,
  ...rest
}: SegmentedRadioProps<Value>) {
  return (
    <div role="radiogroup" data-slot="segmented-radio" {...rest} className={cn(group({ size }), className)}>
      {options.map(({ value, label, disabled }) => (
        <label key={value} data-slot="segmented-radio-option" className={cn(option({ size }), classNames?.option)}>
          <input type="radio" name={name} value={value} className="sr-only" checked={current === value} disabled={disabled} onChange={() => onChange(value)} />
          {label}
        </label>
      ))}
    </div>
  )
}
