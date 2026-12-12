import { describe, expect, it } from "vitest";

import { stories, type Story } from "@/lib/milaStories";

function outcomes(story: Story) {
  let paths = [{ cash: story.budget, fun: 0 }];
  for (const { choices } of story.rounds) {
    paths = paths.flatMap(path =>
      choices.map(choice => ({ cash: path.cash - choice.cost, fun: path.fun + choice.fun })),
    );
  }
  return paths.map(({ cash, fun }) =>
    cash < 0 ? "overspent" : fun < story.minFun ? "missed fun target" : "won",
  );
}

describe("Mila's decisions", () => {
  it.each(stories.en)("keeps $id winnable and balanced in both languages", (story) => {
    const translated = stories.pl.find(({ id }) => id === story.id);
    if (!translated) throw new Error(`Missing Polish story: ${story.id}`);
    const results = outcomes(story);
    expect(outcomes(translated)).toEqual(results);
    expect(results).toHaveLength(8);
    expect(results).toContain("missed fun target");
    expect(results).toContain("overspent");
    // Neither opening decision should lock the player into a losing game.
    expect(results.slice(0, 4)).toContain("won");
    expect(results.slice(4)).toContain("won");
  });
});
