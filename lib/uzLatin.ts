/**
 * Converts Uzbek Latin text from the current alphabet to the new (reformed)
 * one used throughout the app: Oʻ→Ö, Gʻ→Ğ, Sh→Ş, Ch→Ç.
 * Accepts any apostrophe variant (' ʻ ‘ ’ `). Only use on Uzbek text.
 */
const AP = "['`‘’ʻ]";

export function toNewUzbek(text: string): string {
  return text
    .replace(new RegExp(`O${AP}`, "g"), "Ö")
    .replace(new RegExp(`o${AP}`, "g"), "ö")
    .replace(new RegExp(`G${AP}`, "g"), "Ğ")
    .replace(new RegExp(`g${AP}`, "g"), "ğ")
    .replace(/S[Hh]/g, "Ş")
    .replace(/sh/g, "ş")
    .replace(/C[Hh]/g, "Ç")
    .replace(/ch/g, "ç");
}
