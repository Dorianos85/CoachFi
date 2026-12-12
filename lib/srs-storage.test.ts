import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAllCards, getDueIds, recordAnswer, saveCards } from "./srs";

describe("review progress", () => {
  const storage = new Map<string, string>();
  const card = { id: "net-worth", interval: 1, repetitions: 1, easeFactor: 2.6, nextReview: "2026-12-12" };
  beforeEach(() => {
    storage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-12T10:00:00Z"));
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("preserves valid cards and discards malformed records without duplicating reviews", () => {
    storage.set("coachfi-srs", "{}");
    expect(getDueIds([card.id])).toEqual([card.id]);
    storage.set("coachfi-srs", JSON.stringify([
      null, card, {}, card, { ...card, id: "no-date", nextReview: "2026-02-31" },
      { ...card, id: "bad-count", repetitions: "1" }, { ...card, id: "bad-interval", interval: -1 },
    ]));
    expect(getAllCards()).toEqual([card]);
    expect(getDueIds([card.id])).toEqual([card.id]);
  });

  it("respects the stored due date on early practice and advances once on the next due day", () => {
    saveCards([card]);
    const updated = recordAnswer(card.id, true);
    expect(updated).toMatchObject({ interval: 6, nextReview: "2026-12-18", repetitions: 2 });
    expect(recordAnswer(card.id, true)).toEqual(updated);
    expect(getDueIds([card.id])).toEqual([]);
    vi.setSystemTime(new Date("2026-12-18T00:00:00Z"));
    expect(getDueIds([card.id])).toEqual([card.id]);
    expect(recordAnswer(card.id, true).repetitions).toBe(3);
  });

  it("a correction after seeing the answer never replaces a missed review", () => {
    const miss = recordAnswer(card.id, false);
    expect(recordAnswer(card.id, true)).toEqual(miss);
    expect(getAllCards()[0]).toMatchObject({ repetitions: 0, nextReview: "2026-12-13" });
  });
});
