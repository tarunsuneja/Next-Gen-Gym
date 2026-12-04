import { useState } from "react";
import { expiry, type Membership, type Plan } from "./domain";

export function MembershipDates({
  membership,
  plans,
  locked,
}: {
  membership: Membership;
  plans: Plan[];
  locked: boolean;
}) {
  const [name, setName] = useState(membership.planName);
  const [start, setStart] = useState(membership.start);
  const [end, setEnd] = useState(membership.end);
  function update(nextName: string, nextStart: string) {
    setName(nextName);
    setStart(nextStart);
    const plan = plans.find((p) => p.name === nextName);
    if (plan && nextStart) setEnd(expiry(nextStart, plan.months));
  }
  return (
    <>
      <label>
        Plan Name
        {locked ? (
          <input name="planName" readOnly value={name} />
        ) : (
          <select
            name="planName"
            value={name}
            onChange={(e) => update(e.target.value, start)}
          >
            {!plans.some((p) => p.name === name) && (
              <option value={name}>{name}</option>
            )}
            {plans.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </label>
      <label>
        Start Date
        <input
          name="start"
          type="date"
          required
          value={start}
          onChange={(e) => update(name, e.target.value)}
        />
      </label>
      <label>
        Expiry Date
        <input
          name="end"
          type="date"
          required
          value={end}
          onChange={(e) => setEnd(e.target.value)}
        />
      </label>
    </>
  );
}
