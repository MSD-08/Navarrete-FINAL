/**
 * NAVARRETE EVENTS — CENTRAL CONFIGURATION
 * ------------------------------------------------------------------
 * Single source of truth for business info, socials, and integrations.
 * Nothing else in the codebase should hard-code a phone number, email,
 * or social URL — everything reads from here.
 *
 * VERIFIED fields were confirmed via public sources (Instagram/Facebook
 * business pages) at time of build (Sept 2026). PLACEHOLDER fields
 * must be supplied by Navarrete Events before launch — see notes.
 */
const NAVARRETE_CONFIG = {
  business: {
    name: "Navarrete Events",
    legalName: "Navarrete Events", // PLACEHOLDER — confirm legal entity name for footer/legal pages
    founder: "Gabriela Navarrete",
    tagline: "Wedding & Event Planner",
    city: "Tijuana",
    state: "Baja California",
    country: "México",
    address: "Av. Andrés Quintana Roo 1739, Zona Centro, 22000 Tijuana, B.C.", // VERIFIED
    serviceArea: "Baja California · eventos destino", // VERIFIED (Instagram bio: "Baja California Based")
  },

  contact: {
    whatsappNumber: "526632142291", // VERIFIED — E.164, no symbols (from Instagram/Facebook: +52 663 214 2291)
    phoneDisplay: "+52 663 214 2291", // VERIFIED
    officePhone: "+52 664 887 4875", // VERIFIED (Instagram bio secondary line)
    email: "Gabriela@navarreteevents.com", // VERIFIED (Facebook business page)
  },

  social: {
    instagram: "https://www.instagram.com/navarrete.events/", // VERIFIED — 11K followers at time of build
    facebook: "https://www.facebook.com/navarretevents/", // VERIFIED
    // tiktok, pinterest — PLACEHOLDER, add only once an official account is confirmed
  },

  site: {
    url: "https://navarreteevents.com", // VERIFIED domain (currently a "coming soon" placeholder — this build replaces it)
    defaultLanguage: "es",
  },

  whatsapp: {
    // Prefilled message, kept close to Navarrete's own voice. {context} is
    // replaced at runtime with the section/project the visitor came from.
    messageTemplate: {
      es: "Hola Navarrete Events. Me gustaría conocer más sobre sus servicios y comenzar a planear mi evento.{context}",
      en: "Hello Navarrete Events. I'd like to learn more about your services and start planning my event.{context}",
    },
  },

  // ------------------------------------------------------------------
  // INTEGRATIONS — every value below is an intentional PLACEHOLDER.
  // Do not ship fake IDs. Fill in only once Navarrete Events supplies
  // real credentials; each integration silently no-ops while empty.
  // ------------------------------------------------------------------
  integrations: {
    analyticsId: "", // e.g. GA4 "G-XXXXXXX" — PLACEHOLDER
    metaPixelId: "", // PLACEHOLDER
    // Google Apps Script Web App URL — see setup/GOOGLE-SHEETS-SETUP.md
    // Paste the /exec URL you get after deploying the Apps Script.
    // Target sheet: https://docs.google.com/spreadsheets/d/1GYQ41mDKe0N_vwtyV7XqyGVx9J0XaTNHKe67roItie4/edit
    formEndpoint: "https://script.google.com/macros/s/AKfycbyV78TBAsaeIThbLbs9-igURZfNFlu9hHXAPMsMtflCiILNb7N3blQIy3YN3Z8DHJeN/exec", // PLACEHOLDER — paste the Apps Script /exec URL here
    crm: {
      provider: "", // PLACEHOLDER — e.g. "hubspot" | "airtable" | "sheets"
      endpoint: "",
    },
    bookingUrl: "", // PLACEHOLDER — only wire up if a real consultation-booking system exists
  },
};

// Build a WhatsApp deep link with the centrally configured number + prefilled message.
function buildWhatsAppLink(context = "", lang = "es") {
  const base = "https://wa.me/" + NAVARRETE_CONFIG.contact.whatsappNumber;
  const ctxText = context ? ` (${context})` : "";
  const template = NAVARRETE_CONFIG.whatsapp.messageTemplate[lang] || NAVARRETE_CONFIG.whatsapp.messageTemplate.es;
  const msg = template.replace("{context}", ctxText);
  return `${base}?text=${encodeURIComponent(msg)}`;
}
