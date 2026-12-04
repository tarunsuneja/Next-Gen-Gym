import type { Data } from "./domain";
import { defaultWhatsAppTemplates } from "./shared/whatsappTemplates";
export const messageKinds = ["welcome", "receipt", "extension", "due", "expiry", "birthday"] as const;
export type MessageKind = (typeof messageKinds)[number];
export const messageLabels = {
  welcome: "Welcome Message",
  receipt: "Payment Receipt",
  due: "Payment Reminder",
  birthday: "Birthday Wishes",
  expiry: "Membership Expiry Reminder",
  extension: "Membership Extension Confirmation",
};
export function WhatsAppMessageSettings({ gym }: { gym: Data["gym"] }) {
  return (
    <section className="whatsapp-message-settings">
      <h3>WhatsApp Messages</h3>
      <p className="helper">
        Edit the current message below. Details in braces are filled automatically.
      </p>
      {messageKinds.map((kind) => (
        <label key={kind}>
          {messageLabels[kind]}
          <textarea
            name={`message_${kind}`}
            rows={4}
            maxLength={2000}
            defaultValue={gym.whatsappMessages?.[kind]?.trim() || defaultWhatsAppTemplates[kind]}
          />
        </label>
      ))}
      <p className="helper">
        Placeholders:{" "}
        {
          "{memberName}, {gymName}, {planName}, {startDate}, {endDate}, {amount}, {dueDate}, {receipt}, {paymentDate}, {paymentMethod}"
        }
        .
      </p>
      <p className="helper">{"{membershipDetails}, {referenceDetails} and {dueDateDetails}"} insert those details when available. Leave a message blank to restore its default.</p>
    </section>
  );
}
