import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { afterEach, expect, it, vi } from "vitest"
import { SegmentedRadio } from "../../components/segmented-radio"

afterEach(cleanup)

const RANGES = [
  { value: "near", label: "兩週" },
  { value: "all", label: "全部" },
] as const

function Range({ onChange = () => {}, ...props }: { onChange?: (value: string) => void; size?: "default" | "sm"; className?: string; classNames?: { option?: string } }) {
  const [value, setValue] = useState<"near" | "all">("near")
  return (
    <SegmentedRadio
      name="range"
      aria-label="顯示範圍"
      options={RANGES}
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
      {...props}
    />
  )
}

it("是一組有名稱的單選，目前的值是選中的那一個", () => {
  render(<Range />)
  expect(screen.getByRole("radiogroup", { name: "顯示範圍" })).toBeTruthy()
  expect((screen.getByRole("radio", { name: "兩週" }) as HTMLInputElement).checked).toBe(true)
  expect((screen.getByRole("radio", { name: "全部" }) as HTMLInputElement).checked).toBe(false)
})

it("點選項會換值", async () => {
  const onChange = vi.fn()
  render(<Range onChange={onChange} />)
  await userEvent.click(screen.getByText("全部"))
  expect(onChange).toHaveBeenCalledWith("all")
  expect((screen.getByRole("radio", { name: "全部" }) as HTMLInputElement).checked).toBe(true)
})

it("Tab 只停在選中的那一個，方向鍵換值", async () => {
  const onChange = vi.fn()
  render(<Range onChange={onChange} />)
  await userEvent.tab()
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "兩週" }))
  await userEvent.keyboard("{ArrowRight}")
  expect(onChange).toHaveBeenLastCalledWith("all")
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "全部" }))
  await userEvent.keyboard("{ArrowLeft}")
  expect(onChange).toHaveBeenLastCalledWith("near")
  await userEvent.tab()
  expect(document.activeElement).toBe(document.body)
})

it("停用的選項點了不會換值", async () => {
  const onChange = vi.fn()
  render(<SegmentedRadio name="kind" options={[{ value: "a", label: "甲" }, { value: "b", label: "乙", disabled: true }]} value="a" onChange={onChange} />)
  await userEvent.click(screen.getByText("乙"))
  expect(onChange).not.toHaveBeenCalled()
  expect((screen.getByRole("radio", { name: "乙" }) as HTMLInputElement).disabled).toBe(true)
})

it("小尺寸只改大小，選中的顏色跟預設尺寸一樣", () => {
  const { container: normal } = render(<Range />)
  const { container: small } = render(<Range size="sm" />)
  const colours = (root: HTMLElement) => [...root.querySelector("label")!.classList].filter((name) => /selected|highlight|hover/.test(name)).sort()
  expect(colours(small)).toEqual(colours(normal))
  expect(small.firstElementChild!.className).toContain("h-6")
  expect(small.firstElementChild!.className).toContain("text-xs")
})

it("其餘屬性傳到外層，說明文字接得上", () => {
  render(
    <>
      <SegmentedRadio name="kind" aria-label="種類" aria-describedby="hint" data-testid="kind" options={RANGES} value="near" onChange={() => {}} />
      <p id="hint">只影響這一頁</p>
    </>,
  )
  const group = screen.getByRole("radiogroup", { name: "種類", description: "只影響這一頁" })
  expect(group.getAttribute("data-testid")).toBe("kind")
})

it("停用的選項滑過去沒有底色", () => {
  const { container } = render(<Range />)
  const classes = [...container.querySelector("label")!.classList]
  expect(classes).toContain("not-has-disabled:hover:bg-hover")
  expect(classes).not.toContain("hover:bg-hover")
})

it("專案傳的 className 加在外層，跟預設同一類的只留專案的", () => {
  const { container } = render(<Range className="w-full gap-3 rounded-none" />)
  const classes = [...container.firstElementChild!.classList]
  expect(classes).toEqual(expect.arrayContaining(["w-full", "gap-3", "rounded-none", "bg-slot"]))
  expect(classes).not.toContain("gap-1")
  expect(classes).not.toContain("rounded-lg")
})

it("classNames.option 加在每一格，同樣蓋得過預設", () => {
  const { container } = render(<Range classNames={{ option: "px-5 font-normal" }} />)
  for (const label of container.querySelectorAll("label")) {
    const classes = [...label.classList]
    expect(classes).toEqual(expect.arrayContaining(["px-5", "font-normal", "has-checked:bg-selected"]))
    expect(classes).not.toContain("px-3")
    expect(classes).not.toContain("font-medium")
  }
})

it("每個部位有 data-slot，專案的 CSS 選得到", () => {
  const { container } = render(<Range />)
  expect(container.querySelectorAll('[data-slot="segmented-radio"]').length).toBe(1)
  expect(container.querySelectorAll('[data-slot="segmented-radio-option"]').length).toBe(2)
})
