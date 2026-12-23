// Belgelerin gün içinde ne zaman ve hangi mesajla birlikte geleceğini belirler.
import { secondForVirtual, type ClockSpec } from "./clock";
import type { RichDoc } from "./richdoc";
import type { LevelKey, SimDocument, SimEvent } from "./types";

export function placeDocs(
  docs: RichDoc[],
  level: LevelKey,
  events: SimEvent[],
  clock: ClockSpec
): SimDocument[] {
  return docs
    .filter((d) => !d.levels || d.levels.includes(level))
    .map((d) => {
      const subjects = d.withSubject ? [d.withSubject].flat() : [];
      const ev = events.find((e) => subjects.includes(e.subject));
      return {
        id: d.id,
        title: d.title,
        rich: d,
        eventId: ev?.id,
        // Mesaj bu seviyede yoksa belge baştan açıktır
        atSecond: ev ? ev.atSecond : d.at ? secondForVirtual(clock, d.at) : 0,
      };
    });
}
