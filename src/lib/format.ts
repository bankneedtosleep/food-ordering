export function formatBaht(amount: string | number): string {
  const value = typeof amount === "number" ? amount : Number(amount);
  return `${value.toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} บาท`;
}

export function formatTime(iso: string): string {
  const time = new Intl.DateTimeFormat("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Bangkok",
  }).format(new Date(iso));
  return `${time} น.`;
}

export function formatCount(value: number): string {
  return value.toLocaleString("th-TH");
}

export function formatWait(iso: string, now: number): string {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "เพิ่งสั่ง";
  if (minutes < 60) return `รอ ${formatCount(minutes)} นาที`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) return `รอ ${formatCount(hours)} ชั่วโมง`;
  return `รอ ${formatCount(hours)} ชั่วโมง ${formatCount(rest)} นาที`;
}
