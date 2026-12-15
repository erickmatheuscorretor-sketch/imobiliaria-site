const PLACEHOLDER_TOKENS = [
  "sua-chave",
  "sua_chave",
  "cole-aqui",
  "cole_aqui",
  "your-key",
  "your_key",
  "...",
];

function isPlaceholderValue(value: string): boolean {
  const lower = value.toLowerCase();
  return PLACEHOLDER_TOKENS.some((token) => lower.includes(token));
}

export function isValidSupabaseUrl(url: string | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes("SEU-PROJETO")) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidSupabasePublishableKey(
  key: string | undefined
): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  return (
    trimmed.startsWith("sb_publishable_") &&
    trimmed.length > 20 &&
    !isPlaceholderValue(trimmed)
  );
}

export function isValidSupabaseSecretKey(
  key: string | undefined
): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  return (
    trimmed.startsWith("sb_secret_") &&
    trimmed.length > 20 &&
    !isPlaceholderValue(trimmed)
  );
}

export function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "";
  const configured =
    isValidSupabaseUrl(url) && isValidSupabasePublishableKey(publishableKey);

  return { url, publishableKey, configured };
}

export function getSupabaseServiceConfig() {
  const pub = getSupabasePublicConfig();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim() || "";
  const configured = pub.configured && isValidSupabaseSecretKey(secretKey);

  return { ...pub, secretKey, configured };
}
