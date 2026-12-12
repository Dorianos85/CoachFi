export const goal = 8;
export const season = 14000;
export const capacity = 3;
export const startGame = () => ({
  lane: 2, saved: 0, carried: 0, lost: 0, elapsed: 0, spawned: 0, next: 0,
  event: "start" as "start" | "catch" | "save" | "rain" | "safe" | "full",
  drops: [] as { id: number; lane: number; progress: number }[],
});
export type Field = ReturnType<typeof startGame>;

export function move(field: Field, lane: number): Field {
  if (field.saved >= goal || lane < 0 || lane > 4) return field;
  if (lane !== 0 || !field.carried) return { ...field, lane };
  return { ...field, lane, saved: field.saved + field.carried, carried: 0, event: "save" };
}

export function tick(current: Field, dt: number, random: () => number = Math.random): Field {
  if (current.saved >= goal) return current;
  const field = { ...current, elapsed: current.elapsed + dt, drops: [] as Field["drops"] };
  if (field.elapsed >= season) {
    field.elapsed -= season;
    field.event = field.carried ? "rain" : "safe";
    if (field.carried) {
      field.carried--;
      field.lost++;
    }
  }
  if (field.next <= 0) {
    field.drops.push({ id: field.spawned, lane: field.spawned ? 1 + Math.floor(random()*4) : 2, progress: 0 });
    field.spawned++;
    field.next = field.saved >= 4 ? 920 : 1150;
  }
  field.next -= dt;
  for (const drop of current.drops) {
    const progress = drop.progress + dt / (field.saved >= 4 ? 2600 : 3200);
    if (progress >= 0.81 && progress <= 1 && field.lane === drop.lane && field.carried < capacity) {
      field.carried++;
      field.event = field.carried === capacity ? "full" : "catch";
    } else if (progress < 1) field.drops.push({ ...drop, progress });
  }
  return field;
}
