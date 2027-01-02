import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, expect, it } from "vitest"
import { StatusBadge } from "../../components/status-badge"

afterEach(cleanup)

const TONES = ["info", "warning", "success", "danger"] as const

it("四種狀態各用自己的角色畫框、淡底和字，形狀相同", () => {
  render(TONES.map((tone) => <StatusBadge key={tone} tone={tone}>{tone}</StatusBadge>))
  for (const tone of TONES) {
    const badge = screen.getByText(tone)
    expect(badge).toHaveProperty("tagName", "SPAN")
    expect(badge.className).toBe(`inline-block rounded-full border px-1.5 font-sans text-xs leading-[18px] font-semibold border-${tone}/40 bg-${tone}/15 text-${tone}`)
  }
})

it("其餘屬性傳到外層，並帶 data-slot", () => {
  render(<StatusBadge tone="warning" id="ends" title="1/3 結束">明天結束</StatusBadge>)
  const badge = screen.getByText("明天結束")
  expect(badge.id).toBe("ends")
  expect(badge.title).toBe("1/3 結束")
  expect(badge.dataset.slot).toBe("status-badge")
})

it("className 蓋得過同類的預設，其他預設留著", () => {
  render(<StatusBadge tone="info" className="-my-px px-2 font-normal">今天</StatusBadge>)
  const classes = screen.getByText("今天").className.split(" ")
  expect(classes).toEqual(expect.arrayContaining(["-my-px", "px-2", "font-normal", "rounded-full", "text-info"]))
  expect(classes).not.toContain("px-1.5")
  expect(classes).not.toContain("font-semibold")
})
