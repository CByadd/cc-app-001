export interface WebsiteSettings {
  brandName: string;
  tagline: string;
  footerDescription: string;
  phone: string;
  email: string;
  address: string;
  instagramUrl: string;
  instagramEnabled: boolean;
  facebookUrl: string;
  facebookEnabled: boolean;
  twitterUrl: string;
  twitterEnabled: boolean;
  youtubeUrl: string;
  youtubeEnabled: boolean;
  whatsappNumber: string;
  whatsappMessage: string;
  whatsappButtonText: string;
  whatsappEnabled: boolean;
}

export type SocialPlatform = "instagram" | "facebook" | "twitter" | "youtube";

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  brandName: "VIJOS",
  tagline: "Creations",
  footerDescription:
    "Exquisite handcrafted jewellery that blends timeless heritage with modern elegance. Each piece tells a unique story of craftsmanship and passion.",
  phone: "+91 98765 43210",
  email: "contact@vijoscreations.com",
  address: "123 Luxury Lane, Heritage District, Jaipur, India 302001",
  instagramUrl: "https://www.instagram.com/vijoscreations/",
  instagramEnabled: true,
  facebookUrl: "",
  facebookEnabled: false,
  twitterUrl: "",
  twitterEnabled: false,
  youtubeUrl: "",
  youtubeEnabled: false,
  whatsappNumber: "+91 98765 43210",
  whatsappMessage: "Hello! I am interested in your jewellery collection.",
  whatsappButtonText: "Chat with us",
  whatsappEnabled: true,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** International / Indian phone: optional +, digits with spaces, dashes or parentheses (8-15 digits). */
export function isValidPhone(value: string): boolean {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  return /^\+?[\d\s\-()]+$/.test(trimmed) && digits.length >= 8 && digits.length <= 15;
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

/**
 * Only allows http/https URLs (blocks javascript:, data:, vbscript:, file:, etc.).
 * When platform is provided the URL hostname must belong to that network.
 */
export function sanitizeSocialUrl(raw: string, platform?: SocialPlatform): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  if (platform) {
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const allowed: Record<SocialPlatform, string[]> = {
      instagram: ["instagram.com", "instagr.am", "ig.me"],
      facebook: ["facebook.com", "fb.com", "fb.me", "m.facebook.com"],
      twitter: ["x.com", "twitter.com", "mobile.x.com", "mobile.twitter.com"],
      youtube: ["youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"],
    };
    const baseHost = host.replace(/^m\./, "").replace(/^music\./, "");
    if (!allowed[platform].some((h) => baseHost === h || baseHost.endsWith("." + h))) {
      return null;
    }
  }
  return url.toString();
}

export function isUsableSocialLink(url: string | undefined, enabled: boolean | undefined): boolean {
  return Boolean(enabled && url && sanitizeSocialUrl(url));
}

/** tel: href without spaces (e.g. "+91 98765 43210" -> "tel:+919876543210"). */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

export function mailtoHref(email: string): string {
  return `mailto:${email.trim()}`;
}

/** Google Maps search URL built dynamically from the saved address. */
export function mapsHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
}

/**
 * Normalizes a WhatsApp number to international digits (E.164 without "+").
 * "+91 98765 43210" -> "919876543210", "9876543210" -> "919876543210" (default country code),
 * "+44 7911 123456" -> "447911123456".
 */
export function normalizeWhatsappNumber(raw: string, countryCode = "91"): string {
  let digits = (raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  // 10-digit local number: assume the store's default country code (India).
  if (digits.length === 10 && !digits.startsWith("0")) {
    return countryCode + digits;
  }
  // National trunk prefix ("0") before an already-complete number.
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits;
}

/** E.164-style validity check on the normalized digits (8-15 digits, no leading zero). */
export function isValidWhatsappNumber(raw: string): boolean {
  const normalized = normalizeWhatsappNumber(raw);
  return /^[1-9]\d{7,14}$/.test(normalized);
}

/**
 * Builds the WhatsApp click-to-chat URL from admin settings using proper URL encoding.
 * Returns null when the number is missing/invalid so callers never render a broken link.
 */
export function buildWhatsappUrl(number: string, message: string): string | null {
  if (!isValidWhatsappNumber(number)) return null;
  const params = new URLSearchParams({
    phone: normalizeWhatsappNumber(number),
    text: message || "",
    type: "phone_number",
    app_absent: "0",
  });
  return `https://api.whatsapp.com/send/?${params.toString()}`;
}

export interface SettingsValidationResult {
  errors: Record<string, string>;
  sanitized: Partial<WebsiteSettings>;
}

/** Validates & sanitizes an incoming settings payload; returns per-field errors and clean values. */
export function validateWebsiteSettings(
  input: Partial<Record<keyof WebsiteSettings, unknown>>
): SettingsValidationResult {
  const errors: Record<string, string> = {};
  const sanitized: Partial<WebsiteSettings> = {};

  const str = (v: unknown) => (typeof v === "string" ? v.trim() : undefined);
  const bool = (v: unknown) => (typeof v === "boolean" ? v : undefined);

  const brandName = str(input.brandName);
  if (brandName !== undefined) {
    if (!brandName) errors.brandName = "Brand name is required.";
    else if (brandName.length > 60) errors.brandName = "Brand name must be 60 characters or less.";
    else sanitized.brandName = brandName;
  }

  const tagline = str(input.tagline);
  if (tagline !== undefined) {
    if (tagline.length > 60) errors.tagline = "Tagline must be 60 characters or less.";
    else sanitized.tagline = tagline;
  }

  const footerDescription = str(input.footerDescription);
  if (footerDescription !== undefined) {
    if (footerDescription.length > 1000)
      errors.footerDescription = "Footer description must be 1000 characters or less.";
    else sanitized.footerDescription = footerDescription;
  }

  const phone = str(input.phone);
  if (phone !== undefined) {
    if (!isValidPhone(phone))
      errors.phone = "Enter a valid phone number, e.g. +91 98765 43210.";
    else sanitized.phone = phone;
  }

  const email = str(input.email);
  if (email !== undefined) {
    if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
    else sanitized.email = email;
  }

  const address = str(input.address);
  if (address !== undefined) {
    if (!address) errors.address = "Address is required.";
    else if (address.length > 300) errors.address = "Address must be 300 characters or less.";
    else sanitized.address = address;
  }

  const whatsappNumber = str(input.whatsappNumber);
  if (whatsappNumber !== undefined) {
    if (!whatsappNumber) sanitized.whatsappNumber = "";
    else if (!isValidWhatsappNumber(whatsappNumber))
      errors.whatsappNumber = "Please enter a valid WhatsApp number with country code.";
    else sanitized.whatsappNumber = whatsappNumber;
  }

  const whatsappMessage = str(input.whatsappMessage);
  if (whatsappMessage !== undefined) {
    if (whatsappMessage.length > 500)
      errors.whatsappMessage = "WhatsApp message must be 500 characters or less.";
    else sanitized.whatsappMessage = whatsappMessage;
  }

  const whatsappButtonText = str(input.whatsappButtonText);
  if (whatsappButtonText !== undefined) {
    if (whatsappButtonText.length > 40)
      errors.whatsappButtonText = "WhatsApp button text must be 40 characters or less.";
    else sanitized.whatsappButtonText = whatsappButtonText;
  }

  const whatsappEnabledIn = bool(input.whatsappEnabled);
  if (whatsappEnabledIn !== undefined) sanitized.whatsappEnabled = whatsappEnabledIn;

  const platforms: Array<{ key: SocialPlatform; urlKey: `${SocialPlatform}Url`; enabledKey: `${SocialPlatform}Enabled`; label: string }> = [
    { key: "instagram", urlKey: "instagramUrl", enabledKey: "instagramEnabled", label: "Instagram" },
    { key: "facebook", urlKey: "facebookUrl", enabledKey: "facebookEnabled", label: "Facebook" },
    { key: "twitter", urlKey: "twitterUrl", enabledKey: "twitterEnabled", label: "X / Twitter" },
    { key: "youtube", urlKey: "youtubeUrl", enabledKey: "youtubeEnabled", label: "YouTube" },
  ];

  for (const p of platforms) {
    const enabledIn = bool(input[p.enabledKey]);
    if (enabledIn !== undefined) (sanitized as Record<string, unknown>)[p.enabledKey] = enabledIn;

    const rawUrl = str(input[p.urlKey]);
    if (rawUrl === undefined) continue;

    if (!rawUrl) {
      (sanitized as Record<string, unknown>)[p.urlKey] = "";
      continue;
    }
    const clean = sanitizeSocialUrl(rawUrl, p.key);
    if (!clean) {
      errors[p.urlKey] =
        rawUrl.startsWith("http") ?
          `This does not look like a valid ${p.label} URL.` :
          `Only http(s) ${p.label} URLs are allowed.`;
      continue;
    }
    (sanitized as Record<string, unknown>)[p.urlKey] = clean;
  }

  for (const p of platforms) {
    if (errors[p.urlKey]) continue;
    const enabled = bool(input[p.enabledKey]);
    const url = str(input[p.urlKey]);
    if (enabled && !url) {
      errors[p.urlKey] = `${p.label} is enabled but no URL was provided.`;
    }
  }

  // WhatsApp cross-field checks (input contains the merged current+incoming settings).
  const whatsappEnabled = whatsappEnabledIn ?? DEFAULT_WEBSITE_SETTINGS.whatsappEnabled;
  if (whatsappEnabled && !whatsappNumber && !errors.whatsappNumber) {
    errors.whatsappNumber = "Please enter a valid WhatsApp number with country code.";
  }
  if (whatsappEnabled && !whatsappButtonText && !errors.whatsappButtonText) {
    errors.whatsappButtonText = "Button text is required when WhatsApp is enabled.";
  }

  return { errors, sanitized };
}
