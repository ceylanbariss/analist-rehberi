"use client";

import { wordCount } from "@/lib/simulation/scoring";
import type { LevelKey, LevelTask, SimEvent, TaskAnswers } from "@/lib/simulation/types";

interface Props {
  task: LevelTask;
  levelKey: LevelKey;
  answers: TaskAnswers;
  onChange: (a: TaskAnswers) => void;
  deliveredIds: Set<string>;
  events: SimEvent[];
  disabled?: boolean;
  onActivity?: () => void;
}

export function TaskPanel({
  task,
  levelKey,
  answers,
  onChange,
  deliveredIds,
  events,
  disabled,
  onActivity,
}: Props) {
  if (task.kind === "multiple-choice") {
    return (
      <div className="space-y-5">
        <TaskHeader title={task.title} description={task.description} />
        {task.questions.map((q, qi) => {
          const unlocked = !q.unlockAfterEventId || deliveredIds.has(q.unlockAfterEventId);
          const chosenId = answers.choices[q.id];
          const chosen = q.options.find((o) => o.id === chosenId);
          const waitFor = events.find((e) => e.id === q.unlockAfterEventId);
          if (!unlocked) {
            return (
              <div
                key={q.id}
                className="rounded-xl border border-dashed border-border-soft bg-white/40 p-4 text-sm text-on-surface-variant"
              >
                <span className="mr-2 font-bold text-primary">Karar {qi + 1}</span>
                🔒{" "}
                {waitFor
                  ? `"${waitFor.subject}" mesajı geldiğinde açılacak.`
                  : "Gün ilerledikçe açılacak."}
              </div>
            );
          }
          return (
            <div key={q.id} className="rounded-xl border border-border-soft bg-white p-5 shadow-sm">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">
                Karar {qi + 1}
              </p>
              <p className="mb-4 font-serif text-base font-semibold leading-snug text-on-surface">
                {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((o, oi) => {
                  const isChosen = chosenId === o.id;
                  const locked = !!chosenId || disabled;
                  return (
                    <button
                      key={o.id}
                      disabled={locked}
                      onClick={() => {
                        onChange({ ...answers, choices: { ...answers.choices, [q.id]: o.id } });
                        onActivity?.();
                      }}
                      className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                        isChosen
                          ? o.best
                            ? "border-primary bg-primary/10"
                            : "border-secondary bg-secondary/10"
                          : chosenId
                            ? "border-border-soft opacity-50"
                            : "border-border-soft hover:border-primary/50 hover:bg-primary/5"
                      }`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="text-on-surface">{o.text}</span>
                    </button>
                  );
                })}
              </div>
              {chosen && (
                <div
                  className={`mt-4 rounded-lg border-l-4 p-3 text-xs leading-relaxed ${
                    chosen.best ? "border-primary bg-primary/5" : "border-secondary bg-secondary/5"
                  }`}
                >
                  <p
                    className={`mb-1 font-bold ${chosen.best ? "text-primary" : "text-secondary"}`}
                  >
                    {chosen.best ? "İyi karar" : "Daha iyisi vardı"}
                  </p>
                  <p className="text-on-surface-variant">{chosen.feedback}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (task.kind === "short-report") {
    const w = wordCount(answers.report);
    const tone =
      w < task.minWords ? "text-secondary" : w > task.maxWords ? "text-red-700" : "text-primary";
    return (
      <div className="space-y-4">
        <TaskHeader title={task.title} description={task.description} />
        <div className="whitespace-pre-wrap rounded-lg border-l-4 border-primary bg-background-tint p-4 text-sm leading-relaxed text-on-surface-variant">
          {task.prompt}
        </div>
        {task.hint && levelKey !== "senior" && (
          <p className="text-xs italic text-on-surface-variant">💡 {task.hint}</p>
        )}
        <textarea
          id="guide-reply"
          disabled={disabled}
          value={answers.report}
          onChange={(e) => {
            onChange({ ...answers, report: e.target.value });
            onActivity?.();
          }}
          rows={18}
          placeholder="Raporunu burada yaz. Başlıkları kullan, paydaşların verdiği verilere dayan…"
          className="w-full resize-y rounded-lg border border-border-soft bg-white p-5 text-sm leading-relaxed text-on-surface outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
        />
        <div className="flex items-center justify-between text-xs">
          <span className="text-on-surface-variant">
            Hedef: {task.minWords}–{task.maxWords} kelime
          </span>
          <span className={`font-semibold ${tone}`}>{w} kelime</span>
        </div>
      </div>
    );
  }

  const req = task.sections.filter((s) => s.required);
  const done = req.filter((s) => wordCount(answers.sections[s.id] ?? "") >= 15).length;
  return (
    <div className="space-y-4">
      <TaskHeader title={task.title} description={task.description} />
      <div className="flex flex-wrap gap-1.5">
        {task.sections.map((s) => {
          const n = wordCount(answers.sections[s.id] ?? "");
          return (
            <a
              key={s.id}
              href={`#brd-${s.id}`}
              className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                n >= 15
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border-soft text-on-surface-variant"
              }`}
            >
              {n >= 15 ? "✓ " : ""}
              {s.label}
            </a>
          );
        })}
      </div>
      <p className="text-xs text-on-surface-variant">
        Zorunlu bölümler: {done}/{req.length} tamamlandı
      </p>
      {task.sections.map((s, i) => {
        const n = wordCount(answers.sections[s.id] ?? "");
        return (
          <div
            key={s.id}
            id={`brd-${s.id}`}
            className="rounded-xl border border-border-soft bg-white p-4"
          >
            <div className="mb-2 flex items-center justify-between">
              <label className="font-serif text-sm font-semibold text-on-surface">
                {i + 1}. {s.label}
                {s.required && <span className="ml-1 text-secondary">*</span>}
              </label>
              <span className="text-[10px] text-on-surface-variant">{n} kelime</span>
            </div>
            <textarea
              id={i === 0 ? "guide-reply" : undefined}
              disabled={disabled}
              value={answers.sections[s.id] ?? ""}
              onChange={(e) => {
                onChange({ ...answers, sections: { ...answers.sections, [s.id]: e.target.value } });
                onActivity?.();
              }}
              rows={s.required ? 6 : 4}
              placeholder={s.placeholder}
              className="w-full resize-y rounded-lg border border-border-soft bg-background-warm/40 p-3 text-sm leading-relaxed text-on-surface outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
            />
          </div>
        );
      })}
    </div>
  );
}

function TaskHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">
        Teslim edilecek
      </p>
      <h2 className="font-serif text-xl font-semibold italic text-primary">{title}</h2>
      <p className="mt-1 text-sm text-on-surface-variant">{description}</p>
    </div>
  );
}
