import type { ChoiceOption } from "./types";

/** En yüksek toplam etkili seçenek(ler)i "best" olarak işaretle */
export function markBest(options: ChoiceOption[]): ChoiceOption[] {
  const sum = (o: ChoiceOption) =>
    o.impact.analitik + o.impact.paydas + o.impact.oncelik + o.impact.iletisim;
  const max = Math.max(...options.map(sum));
  return options.map((o) => ({ ...o, best: o.best ?? sum(o) === max }));
}
