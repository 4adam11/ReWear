// Pay-by-UPI details shown at checkout. Set VITE_UPI_ID in client/.env to change the account.
export const UPI_ID = import.meta.env.VITE_UPI_ID || "abulqadirbehrenwala2-1@oksbi";
export const UPI_NAME = "ReWear";

// upi://pay link that any UPI app understands (QR code or tap-to-pay on a phone).
// The UPI ID stays unencoded: some apps don't decode "%40" back to "@".
export const upiLink = (amount, note = "ReWear order") =>
  `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;

// UPI transaction reference (UTR) printed on every UPI receipt: 12 digits
export const isUtr = (s) => /^\d{12}$/.test(String(s).trim());
