import { useState } from "react";
import { type Data, id, money, today } from "./domain";
export function PaymentDetails({
  amount,
  gym,
  paymentDate,
  onPaymentDateChange,
}: {
  amount: number;
  gym?: Data["gym"];
  paymentDate?: string;
  onPaymentDateChange?: (value: string) => void;
}) {
  const [method, setMethod] = useState("Cash");
  const [requestId] = useState(id);
  return (
    <section className="checkout-payment">
      <h3>Payment received</h3>
      <input type="hidden" name="paymentRequestId" value={requestId} />
      {amount === 0 ? (
        <>
          <input type="hidden" name="method" value="Cash" />
          <p className="context-note">
            No payment due. This membership is complimentary.
          </p>
        </>
      ) : (
        <>
          <div className="form-grid">
            <label>
              Payment Date
              <input
                name="paymentDate"
                aria-label="Payment date"
                type="date"
                required
                {...(paymentDate !== undefined
                  ? { value: paymentDate, onChange: (event: React.ChangeEvent<HTMLInputElement>) => onPaymentDateChange?.(event.target.value) }
                  : { defaultValue: today() })}
                max={today()}
              />
            </label>
            <label>
              Amount received (₹)
              <input
                name="receivedAmount"
                type="number"
                readOnly
                value={(amount / 100).toFixed(2)}
                aria-describedby="full-payment-note"
              />
            </label>
            <label>
              Payment method
              <select
                name="method"
                aria-label="Payment method"
                required
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option>Cash</option>
                <option>UPI</option>
                <option>Card</option>
                <option>Bank transfer</option>
              </select>
            </label>
          </div>
          {method === "UPI" && gym?.paymentQr && (
            <div className="payment-qr-display">
              <h4>Scan To Pay</h4>
              <img src={gym.paymentQr} alt="Gym UPI payment QR code" />
              {gym.paymentPayee && <strong>{gym.paymentPayee}</strong>}
              <span>{money(amount)}</span>
              <p className="helper">
                Verify the payee in your UPI app. Confirm receipt before
                recording payment.
              </p>
            </div>
          )}
          <label>
            {method === "Cash"
              ? "Collection note (optional)"
              : "Transaction reference (optional)"}
            <input
              key={method}
              name="reference"
              aria-label={
                method === "Cash"
                  ? "Collection note (optional)"
                  : "Transaction reference"
              }
              maxLength={150}
              autoComplete="off"
              placeholder={
                method === "Cash"
                  ? "Optional note"
                  : "UPI / card / bank transaction reference"
              }
            />
          </label>
          <p className="helper" id="full-payment-note">
            Full payment: {money(amount)}. Record only after receiving the
            money.
          </p>
        </>
      )}
    </section>
  );
}
