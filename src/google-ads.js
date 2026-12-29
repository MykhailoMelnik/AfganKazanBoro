// Google Ads purchase conversion. The gtag.js loader for this conversionId is in index.html.
export const GOOGLE_ADS = {
  conversionId: "AW-18663808431",
  conversionLabel: "hO2YCJqOydcdEK-7zMNF",
};

function newTransactionId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function trackPurchaseConversion(price) {
  if (typeof window.gtag !== "function") return;

  const params = {
    send_to: `${GOOGLE_ADS.conversionId}/${GOOGLE_ADS.conversionLabel}`,
    transaction_id: newTransactionId(),
  };
  const value = Number(price);
  if (Number.isFinite(value) && value > 0) {
    params.value = value;
    params.currency = "UAH";
  }
  window.gtag("event", "conversion", params);
}
