export function normalizeIndonesianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  let normalized = digits;
  if (normalized.startsWith("0")) {
    normalized = `62${normalized.slice(1)}`;
  } else if (normalized.startsWith("8")) {
    normalized = `62${normalized}`;
  }

  if (!normalized.startsWith("628")) return null;
  if (normalized.length < 10 || normalized.length > 15) return null;
  return normalized;
}

export function formatWhatsAppDisplay(normalized: string): string {
  const digits = normalized.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    const local = `0${digits.slice(2)}`;
    if (local.length >= 10 && local.length <= 13) {
      const part1 = local.slice(0, 4);
      const part2 = local.slice(4, 8);
      const part3 = local.slice(8);
      return `${part1}-${part2}-${part3}`;
    }
    return local;
  }
  return normalized;
}
