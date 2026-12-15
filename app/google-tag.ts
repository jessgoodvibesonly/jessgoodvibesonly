// Google-supplied installation; destinations and conversion rules live in Google.
// Do not add a second loader or treat booking-link clicks as completed bookings.
export const googleTagSrc = "https://www.googletagmanager.com/gtm.js?id=GTM-TXMNTVQM";
export const googleTagInit = `window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
if (!window.__jessGoogleTagInitialized) {
  window.__jessGoogleTagInitialized = true;
  window.gtag('js', new Date());
}`;

// The newspaper is a standalone HTML route and does not render RootLayout.
export const googleTagHtml = `<script id="jess-google-tag-init">${googleTagInit}</script><script id="jess-google-tag" async src="${googleTagSrc}"></script>`;
