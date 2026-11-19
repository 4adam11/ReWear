import { useEffect, useState } from "react";
import { LogoMark } from "./ui/Logo";
import { upiLink } from "../utils/upi";

// QR code for a UPI payment of `amount`, with the ReWear mark in the middle.
// High error correction (H) lets scanners read it with the centre covered.
const UpiQr = ({ amount, size = 208 }) => {
  const [src, setSrc] = useState("");
  const link = upiLink(amount);

  useEffect(() => {
    let live = true;
    // Loaded only when someone picks UPI, so the QR library stays out of the main bundle
    import("qrcode")
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(link, { errorCorrectionLevel: "H", margin: 1, width: size * 2, color: { dark: "#2b1d14", light: "#ffffff" } })
      )
      .then((url) => live && setSrc(url))
      .catch(() => live && setSrc(""));
    return () => {
      live = false;
    };
  }, [link, size]);

  return (
    <div className="relative flex-shrink-0 bg-white rounded-sm border border-line p-2" style={{ width: size + 18, height: size + 18 }}>
      {src ? (
        <img src={src} width={size} height={size} alt={`UPI QR code to pay ₹${amount} to ReWear`} className="block" />
      ) : (
        <div className="w-full h-full grid place-items-center text-xs text-faint">Making QR code…</div>
      )}
      {src && (
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[14px] bg-white p-1">
          <LogoMark size={Math.round(size * 0.2)} />
        </span>
      )}
    </div>
  );
};

export default UpiQr;
