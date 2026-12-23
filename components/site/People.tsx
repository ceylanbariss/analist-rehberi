import type { CardPerson } from "@/lib/scenarios/cards";

export const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

export function PeopleRow({ people }: { people: CardPerson[] }) {
  return (
    <span className="people-row">
      {people.map((p) => (
        <span key={p.name} style={{ background: p.color }} title={`${p.name}, ${p.role}`}>
          {initialsOf(p.name)}
        </span>
      ))}
    </span>
  );
}
