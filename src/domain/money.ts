export function toSatang(amount: string | number): number {
  const raw = String(amount).trim();
  if (!/^-?\d+(\.\d+)?$/.test(raw)) {
    throw new Error(`Invalid money value: ${raw}`);
  }
  const negative = raw.startsWith("-");
  const [wholeRaw, fractionRaw = ""] = raw.slice(negative ? 1 : 0).split(".");
  const satang = Number(wholeRaw) * 100 + Number((fractionRaw + "00").slice(0, 2));
  return negative ? -satang : satang;
}

export function fromSatang(satang: number): string {
  const sign = satang < 0 ? "-" : "";
  const absolute = Math.abs(Math.trunc(satang));
  return `${sign}${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, "0")}`;
}
