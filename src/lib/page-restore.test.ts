import { describe, expect, it, vi } from "vitest";
import { onPageRestore } from "./page-restore";

function pageshow(persisted: boolean): Event {
  const event = new Event("pageshow");
  Object.defineProperty(event, "persisted", { value: persisted });
  return event;
}

describe("onPageRestore", () => {
  it("persisted가 true이면 콜백을 호출한다", () => {
    const target = new EventTarget();
    const callback = vi.fn();
    onPageRestore(callback, target);
    target.dispatchEvent(pageshow(true));
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("persisted가 false이면 콜백을 호출하지 않는다", () => {
    const target = new EventTarget();
    const callback = vi.fn();
    onPageRestore(callback, target);
    target.dispatchEvent(pageshow(false));
    expect(callback).not.toHaveBeenCalled();
  });

  it("돌려받은 함수를 부르면 더 이상 호출하지 않는다", () => {
    const target = new EventTarget();
    const callback = vi.fn();
    const off = onPageRestore(callback, target);
    off();
    target.dispatchEvent(pageshow(true));
    expect(callback).not.toHaveBeenCalled();
  });
});
