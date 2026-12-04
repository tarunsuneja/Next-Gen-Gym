import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { type Data, type Member, date } from "../../domain";
import { MemberAvatar } from "../../MemberAvatar";
import { buildWorkspaceIndex } from "../../domain/workspaceIndex";
import { membershipCountdown } from "../../shared/membershipCountdown";
import { WhatsAppLink, expiryMessage } from "../../WhatsAppActions";

export function ExpiredMembersPreview({
  data,
  index,
  day,
  open,
  viewAll,
}: {
  data: Data;
  index: ReturnType<typeof buildWorkspaceIndex>;
  day: string;
  open: (member: Member) => void;
  viewAll: () => void;
}) {
  const rows = useMemo(
    () =>
      data.members
        .flatMap((member) => {
          const period = index.latest(member.id);
          return !member.archived && period && period.end < day
            ? [{ member, period }]
            : [];
        })
        .sort(
          (a, b) =>
            b.period.end.localeCompare(a.period.end) ||
            a.member.name.localeCompare(b.member.name),
        ),
    [data.members, index, day],
  );
  return (
    <section className="panel expired-members-panel">
      <div className="panel-header">
        <div>
          <h2>Expired Members</h2>
          <p>
            {rows.length} {rows.length === 1 ? "member" : "members"} with
            expired memberships
          </p>
        </div>
        <button
          type="button"
          className="text-button"
          aria-label="View all expired members"
          onClick={viewAll}
        >
          View All <ArrowUpRight size={15} />
        </button>
      </div>
      {rows.slice(0, 5).map(({ member, period }) => {
        return (
          <div className="expired-member-row" key={member.id}>
            <button
              type="button"
              className="expired-member-open"
              aria-label={`Open ${member.name}`}
              onClick={() => open(member)}
            >
              <MemberAvatar name={member.name} photo={member.photo} />
              <span>
                <strong>{member.name}</strong>
                <small>{period.planName}</small>
                <small>
                  {date(period.end)} · {membershipCountdown(period.end, day)}
                </small>
              </span>
            </button>
            <WhatsAppLink phone={member.phone} message={expiryMessage(data, member)} className="small-button expired-whatsapp-message" ariaLabel="WhatsApp Message"><span className="expired-reminder-label">WhatsApp Message</span></WhatsAppLink>
          </div>
        );
      })}
      {!rows.length && (
        <div className="empty">
          <p>No expired memberships.</p>
        </div>
      )}
    </section>
  );
}
