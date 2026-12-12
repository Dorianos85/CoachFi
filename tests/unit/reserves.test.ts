import { expect, test } from "vitest";
import { levels, move, season, startGame, tick } from "@/lib/reserves";

test("the first catch can be banked and survives a storm", () => {
  let field = startGame();
  for (let i=0; i<70; i++) field = tick(field, 50, () => 0);
  expect(field.carried).toBe(1);
  const banked = move(field,0);
  expect(banked.saved).toBe(1);
  expect(move(banked,0).saved).toBe(1);
  const storm = (x: typeof field) => tick({...x, elapsed: season-10}, 20);
  expect(storm(field)).toMatchObject({lost:1,carried:0,saved:0});
  expect(storm(banked)).toMatchObject({lost:0,carried:0,saved:1});
});

test.each(levels.map((rules, level) => ({...rules, level})))(
  "level $level ends at exactly $goal and starts with a fair catch",
  ({level, goal, season}) => {
    let field = startGame(level);
    for (let frame=0; frame<1600 && field.saved<goal; frame++) {
      field = tick(field, 40, () => .3);
      if (field.carried === 3 || field.saved + field.carried === goal) {
        field = move(move(field,0),2);
      }
    }
    expect(field.saved).toBe(goal);
    expect(field.carried).toBe(0);
    expect(move(field,3)).toBe(field);
    const storm = tick({...startGame(level), elapsed:season-1, carried:2}, 30);
    expect(storm).toMatchObject({storms:1, elapsed:29, carried:1, lost:1});
  },
);

test("capacity is limited and three deliveries can finish a round", () => {
  let f = startGame();
  for (let i=0;i<2000;i++) {
    f = tick(f,50,()=>0.3);
    if (f.carried === 3 && f.saved < 6) f = move(move(f,0),2);
  }
  expect(f.saved).toBe(6);
  expect(f.carried).toBeLessThanOrEqual(3);
  const done = move(f,0);
  expect(done.saved).toBeGreaterThanOrEqual(8);
  expect(tick(done,50)).toEqual(done);
});
