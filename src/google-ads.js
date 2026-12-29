// Google Ads conversion tracking. Replace both placeholders with the real values
// from Google Ads (the "send_to" value is AW-XXXXXXXXX/CONVERSION_LABEL).
// While either placeholder is still here, the Google tag is not loaded.
export const GOOGLE_ADS = {
  conversionId: "AW-XXXXXXXXX",
  conversionLabel: "CONVERSION_LABEL",
};

const { conversionId, conversionLabel } = GOOGLE_ADS;
const hasConversionId = /^AW-\d+$/.test(conversionId);
const hasConversionLabel = Boolean(conversionLabel) && conversionLabel !== "CONVERSION_LABEL";
const configured = hasConversionId && hasConversionLabel;

let tagLoaded = false;

export function setupGoogleAds() {
  if (!configured || tagLoaded) return;
  tagLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(conversionId)}`;
  document.head.appendChild(script);

  window.gtag("js", new Date());
  window.gtag("config", conversionId);
}

export function trackPurchaseConversion(price) {
  if (!tagLoaded) return;

  const params = { send_to: `${conversionId}/${conversionLabel}` };
  const value = Number(price);
  if (Number.isFinite(value) && value > 0) {
    params.value = value;
    params.currency = "UAH";
  }
  window.gtag("event", "conversion", params);
}
