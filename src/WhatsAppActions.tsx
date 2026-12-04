import { internationalPhone } from "./shared/phone";
import { MessageCircle } from "lucide-react";
import { defaultWhatsAppTemplates } from "./shared/whatsappTemplates";
export const WHATSAPP_ACTION_LABEL = "WhatsApp Message";
import {
  balance,
  date,
  money,
  outstanding,
  latest,
  today,
  type Data,
  type Member,
  type Payment,
} from "./domain";

export function customMessage(
  data: Data,
  kind: "welcome" | "receipt" | "due" | "birthday" | "expiry" | "extension",
  member?: Member,
  payment?: Payment,
) {
  const template = data.gym.whatsappMessages?.[kind]?.trim() || (kind === "extension" ? defaultWhatsAppTemplates.extension : "");
  if (!template) return "";
  const period = kind === "expiry" && member ? latest(data, member.id) : payment
    ? data.memberships.find((s) => s.id === payment.membershipId)
    : data.memberships
        .filter((s) => s.memberId === member?.id && !s.cancelled)
        .sort((a, b) => b.start.localeCompare(a.start))[0];
  const due = data.memberships
    .filter((s) => s.memberId === member?.id && outstanding(data, s) > 0)
    .map((s) => s.dueDate || s.start)
    .sort()[0];
  const values: Record<string, string> = {
    memberName: payment?.memberName || member?.name || "member",
    gymName: payment?.gymName || data.gym.name,
    planName: period?.planName || "",
    startDate: period ? date(period.start) : "",
    endDate: period ? date(period.end) : "",
    amount: money(payment?.amount ?? (member ? balance(data, member.id) : 0)),
    dueDate: due ? date(due) : "",
    receipt: payment?.receipt || "",
    paymentDate: payment ? date(payment.at) : "",
    paymentMethod: payment?.method || "",
    membershipDetails: period ? `\nMembership: ${period.planName}\nValid: ${date(period.start)} to ${date(period.end)}` : "",
    referenceDetails: payment?.reference ? `\nReference: ${payment.reference}` : "",
    dueDateDetails: due ? `\nDue date: ${date(due)}` : "",
  };
  return template.replace(
    /\{(\w+)\}/g,
    (match, key: string) => values[key] ?? match,
  );
}
export function birthdayMessage(data: Data, member: Member) {
  return (
    customMessage(data, "birthday", member) ||
    `Happy Birthday, ${member.name}! Wishing you a wonderful year of health, strength and happiness. Best wishes from ${data.gym.name}!`
  );
}
export function whatsappUrl(phone: string, message: string) {
  const digits = internationalPhone(phone);
  if (!/^[1-9]\d{10,14}$/.test(digits)) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
export function welcomeMessage(data: Data, member: Member) {
  const period = data.memberships
    .filter((s) => s.memberId === member.id && !s.cancelled)
    .sort((a, b) => b.start.localeCompare(a.start))[0];
  return (
    customMessage(data, "welcome", member) ||
    `Welcome to ${data.gym.name}, ${member.name}!\nYour registration is complete.${period ? `\nMembership: ${period.planName}\nValid: ${date(period.start)} to ${date(period.end)}` : ""}\nWe're happy to have you with us!`
  );
}
export function receiptMessage(data: Data, payment: Payment) {
  const member = data.members.find((m) => m.id === payment.memberId);
  const period = data.memberships.find((s) => s.id === payment.membershipId);
  return (
    customMessage(data, "receipt", member, payment) ||
    `Hello ${payment.memberName || member?.name || "member"},\n${payment.gymName || data.gym.name} has received your payment of ${money(payment.amount)}.\nReceipt: ${payment.receipt}\nDate: ${date(payment.at)}\nPayment method: ${payment.method}${payment.reference ? `\nReference: ${payment.reference}` : ""}${period ? `\nMembership: ${period.planName}\nValid: ${date(period.start)} to ${date(period.end)}` : ""}\nThank you!`
  );
}
export function extensionMessage(data: Data, payment: Payment) {
  const member = data.members.find(m => m.id === payment.memberId);
  return customMessage(data, "extension", member, payment);
}
export function dueMessage(data: Data, member: Member) {
  const periods = data.memberships.filter(
    (s) => s.memberId === member.id && outstanding(data, s) > 0,
  );
  const due = periods.map((s) => s.dueDate || s.start).sort()[0];
  return (
    customMessage(data, "due", member) ||
    `Hello ${member.name},\nA friendly reminder from ${data.gym.name}: your pending membership fee is ${money(balance(data, member.id))}.${due ? `\nDue date: ${date(due)}` : ""}\nPlease contact the gym to complete your payment. If you have already paid, please let us know. Thank you!`
  );
}
export function expiryMessage(data: Data, member: Member) {
  const period = latest(data, member.id);
  return customMessage(data, "expiry", member) ||
    `Hello ${member.name},\nYour ${period?.planName || "gym"} membership at ${data.gym.name}${period ? ` expired on ${date(period.end)}` : " has expired"}.\nPlease contact us to purchase your next membership. We look forward to seeing you again!`;
}
export function memberContactMessage(data: Data, member: Member) {
  if (balance(data, member.id) > 0) return dueMessage(data, member);
  const period = latest(data, member.id);
  if (period && period.end < today()) return expiryMessage(data, member);
  return `Hello ${member.name},\nGreetings from ${data.gym.name}!`;
}
export function WhatsAppLink({
  phone,
  message,
  children = WHATSAPP_ACTION_LABEL,
  className = "small-button",
  ariaLabel,
}: {
  phone: string;
  message: string;
  children?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const url = whatsappUrl(phone, message);
  return url ? (
    <a
      className={className}
      aria-label={ariaLabel}
      title={ariaLabel}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <MessageCircle size={16} />
      {children}
    </a>
  ) : (
    <span className="muted">Valid mobile number required for WhatsApp</span>
  );
}
