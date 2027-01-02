import type { ReactNode } from "react"

const GROUP = {
  default: "gap-1 rounded-lg p-1 text-sm",
  sm: "gap-0.5 rounded-md p-0.5 text-xs",
}

const OPTION = {
  default: "rounded-md px-3 py-1",
  sm: "h-[18px] rounded-sm px-2",
}

export interface SegmentedRadioProps<Value extends string> {
  name: string
  options: readonly { value: Value; label: ReactNode; disabled?: boolean }[]
  value: Value | undefined
  onChange: (value: Value) => void
  size?: keyof typeof GROUP
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

export function SegmentedRadio<Value extends string>({
  name,
  options,
  value: current,
  onChange,
  size = "default",
  className,
  ...label
}: SegmentedRadioProps<Value>) {
  return (
    <div
      role="radiogroup"
      {...label}
      className={["inline-grid auto-cols-fr grid-flow-col border border-rim bg-slot", GROUP[size], className].filter(Boolean).join(" ")}
    >
      {options.map(({ value, label, disabled }) => (
        <label
          key={value}
          className={[
            "flex cursor-pointer items-center justify-center font-medium whitespace-nowrap hover:bg-hover has-checked:bg-selected has-checked:text-on-selected has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-highlight has-disabled:cursor-default has-disabled:opacity-50",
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
