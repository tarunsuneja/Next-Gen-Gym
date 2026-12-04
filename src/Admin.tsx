import { ModalView } from "./ModalView";
import { ServerHistory } from "./shared/ServerHistory";
import { supportsHistory } from "./data/history";
import type { AuditEntry } from "./domain";
import { useState, type FormEvent } from "react";
import {
  UserPlus,
  UserCog,
  History,
  ChevronRight,
} from "lucide-react";
import type { Data, Staff, StaffRole } from "./domain";
import type { Action } from "./api";
const roleLabel: Record<string, string> = {
  owner: "Admin",
  reception: "Staff",
};
const actionLabel = (a: string) => {
  const map: Record<string, string> = {
    member: "Member saved",
    memberDelete: "Member deleted",
    membership: "Membership created",
    membershipEdit: "Membership details updated",
    membershipExpire: "Membership expired",
    freeze: "Membership frozen",
    resume: "Membership resumed",
    cancel: "Membership cancelled",
    dueDate: "Due date changed",
    payment: "Payment collected",
    void: "Payment voided",
    attendance: "Check-in recorded",
    checkout: "Member checked out",
    attendanceRemove: "Check-in corrected",
    reminder: "Contact logged",
    settings: "Gym details changed",
    plan: "Plan saved",
    planDelete: "Plan deleted",
    staffAdd: "Staff added",
    staffUpdate: "Staff updated",
    staffRemove: "Staff removed",
    whatsappConfig: "WhatsApp settings changed",
    whatsappTemplate: "WhatsApp template saved",
    whatsappTemplateDelete: "WhatsApp template deleted",
    reminderRule: "Reminder rule saved",
    reminderRuleDelete: "Reminder rule deleted",
    whatsappSeed: "Default templates added",
  };
  return (
    map[a] || a.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())
  );
};
const stamp = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export function StaffManager({
  data,
  busy,
  mutate,
  flash,
}: {
  data: Data;
  busy: boolean;
  mutate: (a: Action, message?: string) => Promise<unknown>;
  flash: (s: string) => void;
}) {
  const staff = data.staff ?? [];
  const [editor, setEditor] = useState<{ member?: Staff } | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("reception");
  const [enabled, setEnabled] = useState(true);
  const [error, setError] = useState("");
  function open(member?: Staff) {
    setEmail(member?.email || "");
    setRole(member?.role || "reception");
    setEnabled(member?.enabled ?? true);
    setError("");
    setEditor({ member });
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const member = editor?.member;
    const saved = await mutate(
      member
        ? {
            type: "staffUpdate",
            payload: { id: member.id, role, enabled },
          }
        : { type: "staffAdd", payload: { email: email.trim(), role } },
      member ? "Staff updated" : "Staff added",
    );
    if (saved) setEditor(null);
    else
      setError(
        "Unable to save. Check the email and account permissions, then try again.",
      );
  }
  return (
    <section className="panel settings-card staff-access-card">
      <div className="panel-header">
        <h2>
          <UserCog size={18} /> Staff &amp; Access
        </h2>
        <button
          type="button"
          className="small-button"
          disabled={busy}
          onClick={() => open()}
        >
          <UserPlus size={15} /> Add Staff
        </button>
      </div>
      <div className="staff-table-container">
        <table className="staff-access-table">
          <caption className="sr-only">
            Staff accounts and access permissions
          </caption>
          <thead>
            <tr>
              <th scope="col">Account</th>
              <th scope="col">Role</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr key={member.id}>
                <td>
                  <strong>{member.email}</strong>
                  {member.self && <small>You</small>}
                </td>
                <td>{roleLabel[member.role] || member.role}</td>
                <td>
                  <span
                    className={`badge ${member.enabled ? "success" : "neutral"}`}
                  >
                    {member.enabled ? "Active" : "Disabled"}
                  </span>
                </td>
                <td>
                  <div className="staff-row-actions">
                    <button
                      type="button"
                      className="small-button"
                      disabled={busy || member.self}
                      aria-label={`Edit ${member.email}`}
                      onClick={() => open(member)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="small-button danger-text"
                      disabled={busy || member.self}
                      aria-label={`Delete access for ${member.email}`}
                      onClick={async () => {
                        if (
                          confirm(
                            `Delete gym access for ${member.email}? Their Authentication account and past records will be kept.`,
                          )
                        ) {
                          await mutate(
                            { type: "staffRemove", payload: { id: member.id } },
                            "Staff access deleted",
                          );
                        } else flash("No changes made");
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!staff.length && <p className="helper">No staff accounts added.</p>}
      </div>
      {editor && (
        <ModalView
          title={editor.member ? "Edit Staff Access" : "Add Staff"}
          busy={busy}
          close={() => setEditor(null)}
        >
          <form className="staff-access-form" onSubmit={save}>
            <label>
              Email
              <input
                type="email"
                aria-label={editor.member ? "Staff email" : "New staff email"}
                required
                maxLength={254}
                value={email}
                readOnly={!!editor.member}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {!editor.member && (
              <p className="helper">
                Create the account in Supabase Authentication first, then enter
                its email here.
              </p>
            )}
            <label>
              Role
              <select
                aria-label="Staff role"
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
              >
                <option value="reception">Staff</option>
                <option value="owner">Admin</option>
              </select>
            </label>
            <p className="helper">
              Admins manage everything. Staff can manage members, payments,
              memberships and attendance.
            </p>
            {editor.member && (
              <label>
                Status
                <select
                  value={enabled ? "active" : "disabled"}
                  onChange={(e) => setEnabled(e.target.value === "active")}
                >
                  <option value="active">Active</option>
                  <option value="disabled">Disabled</option>
                </select>
              </label>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={() => setEditor(null)}
              >
                Cancel
              </button>
              <button className="primary" disabled={busy || !email.trim()}>
                {busy
                  ? "Saving…"
                  : editor.member
                    ? "Save Changes"
                    : "Add Staff"}
              </button>
            </div>
          </form>
        </ModalView>
      )}
    </section>
  );
}

export function AuditLog({ data }: { data: Data }) {
  const audit = data.audit ?? [];
  return (
    <section className="panel settings-card">
      <div className="panel-header">
        <h2>
          <History size={18} /> Activity audit
        </h2>
        <span className="section-caption">
          {supportsHistory(data)
            ? "Newest first"
            : `Latest ${audit.length} actions`}
        </span>
      </div>
      <p className="helper">
        Every saved change is recorded with the staff account that made it.
        Admins can review this trail; it cannot be edited or deleted here.
      </p>

      {supportsHistory(data) ? (
        <ServerHistory<AuditEntry>
          label="audit records"
          revision={data.audit}
          query={{ kind: "audit" }}
          render={(rows) => <AuditRows audit={rows} />}
        />
      ) : (
        <AuditRows audit={audit} />
      )}
    </section>
  );
}

function AuditRows({ audit }: { audit: AuditEntry[] }) {
  return (
    <>
      <div
        className="record-scroll"
        role="region"
        aria-label="Activity audit records"
        tabIndex={0}
      >
        {audit.map((a) => (
          <details className="audit-row" key={a.id}>
            <summary>
              <span className="list-icon">
                <History size={16} />
              </span>
              <strong>{actionLabel(a.action)}</strong>
              <span className="audit-meta">
                {a.actor || "Unknown"} · {stamp(a.at)}
              </span>
              <ChevronRight size={16} />
            </summary>
            <pre className="audit-payload">
              {JSON.stringify(a.payload, null, 2)}
            </pre>
          </details>
        ))}
      </div>
      {!audit.length && <p className="helper">No recorded activity yet.</p>}
    </>
  );
}
