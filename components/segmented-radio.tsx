import type { ComponentProps, ReactNode } from "react"

const GROUP = {
  default: "gap-1 rounded-lg p-1 text-sm",
  sm: "gap-0.5 rounded-md p-0.5 text-xs",
}

const OPTION = {
  default: "rounded-md px-3 py-1",
  sm: "h-[18px] rounded-sm px-2",
}

type GroupName = { "aria-label": string; "aria-labelledby"?: string } | { "aria-label"?: string; "aria-labelledby": string }

export type SegmentedRadioProps<Value extends string> = Omit<ComponentProps<"div">, "onChange" | "children" | "role" | "aria-label" | "aria-labelledby"> & GroupName & {
  name: string
  options: readonly { value: Value; label: ReactNode; disabled?: boolean }[]
  value: Value | undefined
  onChange: (value: Value) => void
  size?: keyof typeof GROUP
}

export function SegmentedRadio<Value extends string>({
  name,
  options,
  value: current,
  onChange,
  size = "default",
  className,
  ...group
}: SegmentedRadioProps<Value>) {
  return (
    <div
      role="radiogroup"
      {...group}
      className={["inline-grid auto-cols-fr grid-flow-col border border-rim bg-slot", GROUP[size], className].filter(Boolean).join(" ")}
    >
      {options.map(({ value, label, disabled }) => (
        <label
          key={value}
          className={[
            "flex cursor-pointer items-center justify-center font-medium whitespace-nowrap not-has-disabled:hover:bg-hover has-checked:bg-selected has-checked:text-on-selected has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-highlight has-disabled:cursor-default has-disabled:opacity-50",
            OPTION[size],
          ].join(" ")}
        >
          <input type="radio" name={name} value={value} className="sr-only" checked={current === value} disabled={disabled} onChange={() => onChange(value)} />
          {label}
        </label>
      ))}
    </div>
  )
}
