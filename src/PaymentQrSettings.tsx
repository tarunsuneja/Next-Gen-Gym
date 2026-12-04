import { useState } from "react";
import type { Data } from "./domain";

export function PaymentQrSettings({ gym }: { gym: Data["gym"] }) {
  const [qr, setQr] = useState(gym.paymentQr || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <section className="payment-qr-settings">
      <h3>Payment QR Code</h3>
      <input type="hidden" name="paymentQr" value={qr} />
      <label>
        Payee Name (Optional)
        <input
          name="paymentPayee"
          defaultValue={gym.paymentPayee || ""}
          maxLength={100}
        />
      </label>
      <label>
        Upload QR Code
        <input
          type="file"
          accept="image/png,image/jpeg"
          disabled={loading}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setError("");
            if (
              !["image/png", "image/jpeg"].includes(file.type) ||
              file.size > 5 * 1024 * 1024
            ) {
              setError("Choose a JPG or PNG image up to 5 MB.");
              return;
            }
            setLoading(true);
            const url = URL.createObjectURL(file);
            try {
              const image = new Image();
              image.src = url;
              await image.decode();
              const scale = Math.min(
                1,
                768 / Math.max(image.width, image.height),
              );
              const canvas = document.createElement("canvas");
              canvas.width = Math.max(1, Math.round(image.width * scale));
              canvas.height = Math.max(1, Math.round(image.height * scale));
              const context = canvas.getContext("2d");
              if (!context) throw new Error();
              context.fillStyle = "white";
              context.fillRect(0, 0, canvas.width, canvas.height);
              context.drawImage(image, 0, 0, canvas.width, canvas.height);
              const value = canvas.toDataURL("image/png");
              if (value.length > 600000) {
                setError("Use a simpler QR image without a photo background.");
                return;
              }
              setQr(value);
            } catch {
              setError("Unable to read this image. Choose another JPG or PNG.");
            } finally {
              URL.revokeObjectURL(url);
              setLoading(false);
            }
          }}
        />
      </label>
      {loading && <p role="status">Preparing QR image…</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {qr && (
        <>
          <img
            className="payment-qr-preview"
            src={qr}
            alt="Payment QR preview"
          />
          <button
            type="button"
            className="small-button"
            onClick={() => setQr("")}
          >
            Remove QR Code
          </button>
        </>
      )}
      <p className="helper">
        JPG or PNG. Check the QR with your UPI app before saving. Shown when UPI
        is selected.
      </p>
    </section>
  );
}
