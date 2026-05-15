import React, { useRef, useState } from "react";
import html2canvas from "html2canvas";

export default function App() {
  const [inputAmount, setInputAmount] = useState("");
  const [finalAmount, setFinalAmount] = useState("");

  const captureRef = useRef<HTMLDivElement>(null);

  const upiId = "338112799485231@cnrb";
  const merchantName = "BALUSUPATI SIVA";

  // Allowed endings only
  const endings = [97, 96, 95, 94];

  // Rotation counter
  const [counter, setCounter] = useState(0);

  const generateAmount = (value: string) => {
    const amount = parseFloat(value);

    if (isNaN(amount)) {
      setFinalAmount("");
      return;
    }

    // Detect round figures
    if (amount % 1000 === 0 || amount % 500 === 0) {
      const ending = endings[counter % endings.length];

      // Examples:
      // 40000 → 39997
      // 40000 → 39996
      // 40000 → 39995
      // 40000 → 39994

      const smartAmount = amount - (100 - ending);

      setFinalAmount(smartAmount.toString());

      setCounter(counter + 1);
    } else {
      // Non-round figures stay same
      setFinalAmount(amount.toString());
    }
  };

  // UPI link
  const upiLink = `upi://pay?pa=${upiId}&pn=${merchantName}&am=${finalAmount}&cu=INR`;

  // QR generator
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodeURIComponent(
    upiLink
  )}`;

  // Download image
  const downloadImage = async () => {
    if (!captureRef.current) return;

    const canvas = await html2canvas(captureRef.current, {
      useCORS: true,
      allowTaint: true,
    });

    const link = document.createElement("a");

    link.download = `QR_${finalAmount}.png`;

    link.href = canvas.toDataURL("image/png");

    link.click();
  };

  // Copy image
  const copyImage = async () => {
    if (!captureRef.current) return;

    const canvas = await html2canvas(captureRef.current, {
      useCORS: true,
      allowTaint: true,
    });

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": blob,
        }),
      ]);

      alert("Image copied successfully!");
    });
  };

  return (
    <div
      style={{
        fontFamily: "Arial",
        textAlign: "center",
        padding: "25px",
        background: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      <h1>Dynamic Smart UPI QR</h1>

      <input
        type="number"
        placeholder="Enter Amount"
        value={inputAmount}
        onChange={(e) => {
          setInputAmount(e.target.value);
          generateAmount(e.target.value);
        }}
        style={{
          padding: "14px",
          width: "230px",
          fontSize: "18px",
          borderRadius: "10px",
          border: "1px solid #ccc",
        }}
      />

      {finalAmount && (
        <>
          {/* Image Area */}
          <div
            ref={captureRef}
            style={{
              background: "white",
              padding: "25px",
              borderRadius: "25px",
              display: "inline-block",
              marginTop: "30px",
              boxShadow: "0 0 15px rgba(0,0,0,0.15)",
            }}
          >
            {/* Amount */}
            <h1
              style={{
                color: "#111",
                fontSize: "40px",
                marginBottom: "15px",
                fontWeight: "bold",
              }}
            >
              ₹{finalAmount}
            </h1>

            {/* QR */}
            <img
              crossOrigin="anonymous"
              src={qrUrl}
              alt="QR Code"
              style={{
                width: "320px",
                height: "320px",
              }}
            />

            {/* Beneficiary */}
            <h2
              style={{
                color: "green",
                fontWeight: "bold",
                marginTop: "15px",
                fontSize: "30px",
              }}
            >
              BALUSUPATI SIVA
            </h2>

            {/* Note */}
            <p
              style={{
                color: "red",
                fontSize: "13px",
                marginTop: "10px",
                lineHeight: "22px",
                fontWeight: "500",
              }}
            >
              Amount Will Be settled to your account in
              <br />
              40-50 Mins, Thanks for your Patience.
            </p>
          </div>

          {/* Buttons */}
          <div
            style={{
              marginTop: "25px",
              display: "flex",
              justifyContent: "center",
              gap: "15px",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={copyImage}
              style={{
                background: "#16a34a",
                color: "white",
                border: "none",
                padding: "12px 22px",
                borderRadius: "10px",
                fontSize: "16px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Copy as Image
            </button>

            <button
              onClick={downloadImage}
              style={{
                background: "#2563eb",
                color: "white",
                border: "none",
                padding: "12px 22px",
                borderRadius: "10px",
                fontSize: "16px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              Download Image
            </button>
          </div>
        </>
      )}
    </div>
  );
}
