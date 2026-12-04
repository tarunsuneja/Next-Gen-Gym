import { Download, MessageCircle, ChevronDown } from "lucide-react";
import { GymLogo, IkOnkar } from "../../Brand";
import { GYM_OWNER } from "../../branding";
import { MemberAvatar as Avatar } from "../../MemberAvatar";
import {
  WhatsAppLink,
  welcomeMessage,
  receiptMessage,
  extensionMessage,
  WHATSAPP_ACTION_LABEL,
} from "../../WhatsAppActions";
import { type Data, type Payment, date, money, outstanding } from "../../domain";
export function PaymentReceipt({
  data,
  payment,
  newRegistration = false,
  extensionPayment = false,
  canVoid,
  onVoid,
}: {
  data: Data;
  payment: Payment;
  newRegistration?: boolean;
  extensionPayment?: boolean;
  canVoid: boolean;
  onVoid: (payment: Payment) => void;
}) {
  const memberName = (id: string) =>
    data.members.find((m) => m.id === id)?.name || "Unknown member";
  const period = data.memberships.find((m) => m.id === payment.membershipId);
  const showExtensionMessage = !!period && !period.cancelled && !newRegistration &&
    outstanding(data, period) === 0 && (extensionPayment || data.memberships.some(
      previous => previous.memberId === payment.memberId && previous.id !== period.id && !previous.cancelled && previous.end < period.start,
    ));
  return (
    <>
      <div className="print-receipt">
        <div className="receipt-brand">
          <GymLogo className="receipt-logo" />
          <h2>{payment.gymName || data.gym.name}</h2>
          <p className="receipt-unit">Unit by {GYM_OWNER} <IkOnkar /></p>
          <p>{payment.gymAddress ?? data.gym.address}</p>
          <p>{payment.gymPhone ?? data.gym.phone}</p>
        </div>
        <div className="receipt-title">
          <h3>PAYMENT RECEIPT</h3>
          <strong>{payment.receipt}</strong>
        </div>
        {payment.voided && (
          <p className="error">CANCELLED — {payment.voidReason}</p>
        )}
        <dl>
          <dt>Member</dt>
          <dd className="member-identity">
            <Avatar
              name={payment.memberName || memberName(payment.memberId)}
              photo={data.members.find((m) => m.id === payment.memberId)?.photo}
            />
            {payment.memberName || memberName(payment.memberId)}
          </dd>
          <dt>Payment Date</dt>
          <dd>{date(payment.at)}</dd>
          <dt>Membership</dt>
          <dd>
            {
              data.memberships.find((m) => m.id === payment.membershipId)
                ?.planName
            }
          </dd>
          {period && (
            <>
              <dt>Membership period</dt>
              <dd>
                {date(period.start)} – {date(period.end)}
              </dd>
            </>
          )}
          <dt>Payment method</dt>
          <dd>{payment.method}</dd>
          <dt>Reference</dt>
          <dd>{payment.reference || "—"}</dd>
        </dl>
        <div className="receipt-total">
          <span>Amount received</span>
          <strong>{money(payment.amount)}</strong>
        </div>
        <p className="receipt-thanks">Thank you. Keep showing up.</p>
      </div>
      <div className="form-actions receipt-actions no-print">
        {!payment.voided &&
          data.members.find((m) => m.id === payment.memberId) && (
            <details className="receipt-whatsapp-menu">
              <summary className="small-button"><MessageCircle size={16} />{WHATSAPP_ACTION_LABEL}<ChevronDown size={14} /></summary>
              <div className="receipt-whatsapp-options">
              <WhatsAppLink
                phone={
                  data.members.find((m) => m.id === payment.memberId)!.phone
                }
                message={receiptMessage(data, payment)}
              >
                Payment Receipt
              </WhatsAppLink>
              {showExtensionMessage && (
                <WhatsAppLink phone={data.members.find(m => m.id === payment.memberId)!.phone} message={extensionMessage(data, payment)}>
                  Extension Confirmation
                </WhatsAppLink>
              )}
              {newRegistration && (
                <WhatsAppLink
                  phone={
                    data.members.find((m) => m.id === payment.memberId)!.phone
                  }
                  message={welcomeMessage(
                    data,
                    data.members.find((m) => m.id === payment.memberId)!,
                  )}
                >
                  Welcome Message
                </WhatsAppLink>
              )}
              </div>
            </details>
          )}
        <button className="primary" onClick={() => window.print()}>
          <Download size={16} />
          Print / save PDF
        </button>
        {canVoid && !payment.voided && (
          <button className="danger-button" onClick={() => onVoid(payment)}>
            Cancel payment
          </button>
        )}
      </div>
    </>
  );
}
