// The shop stores a 2-letter country code. Names come from the browser's own list.
const CODES = "KE UG TZ RW BI SS ET SO DJ ZA NG GH EG MA TN SN CI CM ZM ZW MW MZ BW NA AO CD GB IE FR DE ES IT PT NL BE CH AT SE NO DK FI PL GR TR AE SA QA KW OM IN PK BD LK CN JP KR SG MY TH VN ID PH AU NZ US CA MX BR AR CL CO PE".split(" ");
export function countries(): { code: string; name: string }[] {
  let dn: Intl.DisplayNames | null = null;
  try { dn = new Intl.DisplayNames(["en"], { type: "region" }); } catch { /* falls back to codes */ }
  return CODES.map((code) => ({ code, name: dn?.of(code) ?? code })).sort((a, b) => a.name.localeCompare(b.name));
}
export const countryName = (code: string | null | undefined) => {
  if (!code) return "";
  try { return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code; } catch { return code; }
};
