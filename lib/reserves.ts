export const goal = 8;
export const season = 14000;
export const capacity = 3;
export const levels = [
  { goal, season, interval: 1150, fall: 3200 },
  { goal: 10, season: 12000, interval: 1000, fall: 2900 },
  { goal: 12, season: 10000, interval: 900, fall: 2600 },
] as const;
export const startGame = (level = 0) => ({
  level, lane: 2, saved: 0, carried: 0, lost: 0, elapsed: 0, storms: 0, spawned: 0, next: 0,
  event: "start" as "start" | "catch" | "save" | "rain" | "safe" | "full",
  drops: [] as { id: number; lane: number; progress: number }[],
});
export type Field = ReturnType<typeof startGame>;

export function move(field: Field, lane: number): Field {
  if (field.saved >= levels[field.level].goal || lane < 0 || lane > 4) return field;
  if (lane !== 0 || !field.carried) return { ...field, lane };
  return { ...field, lane, saved: field.saved + field.carried, carried: 0, event: "save" };
}

export function tick(current: Field, dt: number, random: () => number = Math.random): Field {
  const rules = levels[current.level];
  if (current.saved >= rules.goal) return current;
  const field = { ...current, elapsed: current.elapsed + dt, drops: [] as Field["drops"] };
  if (field.elapsed >= rules.season) {
    field.elapsed -= rules.season;
    field.storms++;
    field.event = field.carried ? "rain" : "safe";
    if (field.carried) {
      field.carried--;
      field.lost++;
    }
  }
  if (field.next <= 0) {
    field.drops.push({ id: field.spawned, lane: field.spawned ? 1 + Math.floor(random()*4) : 2, progress: 0 });
    field.spawned++;
    field.next = rules.interval * (field.saved >= rules.goal / 2 ? .8 : 1);
  }
  field.next -= dt;
  for (const drop of current.drops) {
    const fall = rules.fall * (field.saved >= rules.goal / 2 ? .82 : 1);
    const progress = drop.progress + dt / fall;
    if (progress >= 0.81 && progress <= 1 && field.lane === drop.lane &&
        field.carried < capacity && field.saved + field.carried < rules.goal) {
      field.carried++;
      field.event = field.carried === capacity || field.saved + field.carried === rules.goal ? "full" : "catch";
    } else if (progress < 1) field.drops.push({ ...drop, progress });
  }
  return field;
}
