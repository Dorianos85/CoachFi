import type { Story } from "./milaStories";

export function outcome(story: Story, picks: number[]) {
  const choices = picks.map((pick, i) => story.rounds[i].choices[pick]);
  const cash = story.budget - choices.reduce((sum, choice) => sum + choice.cost, 0);
  const fun = choices.reduce((sum, choice) => sum + choice.fun, 0);
  return { cash, fun, choices, won: picks.length === story.rounds.length && cash >= 0 && fun >= story.minFun };
}

// Compare the closest winning route, keeping as many of the player's choices as possible.
export function alternative(story: Story, picks: number[]) {
  const paths = story.rounds.reduce<number[][]>((prev, round) =>
    prev.flatMap(path => round.choices.map((_, i) => [...path, i])), [[]]);
  return paths.map(path => ({
    ...outcome(story, path),
    changed: path.flatMap((pick, i) => pick !== picks[i] ? [i] : []),
  })).filter(result => result.won && result.changed.length)
    .sort((a,b) => a.changed.length - b.changed.length || b.cash - a.cash || b.fun - a.fun)[0];
}
