import { L, locale } from "../site/i18n";

export function when(iso: string | null | undefined, tz?: string): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(locale(), {
    timeZone: tz, month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}
export function ago(iso: string | null | undefined): string {
  if (!iso) return L("never", "heç vaxt", "никогда");
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return L("just now", "indicə", "только что");
  const n = s < 3600 ? Math.floor(s / 60) : s < 86400 ? Math.floor(s / 3600) : Math.floor(s / 86400);
  if (s < 3600) return L(`${n} min ago`, `${n} dəq əvvəl`, `${n} мин назад`);
  if (s < 86400) return L(`${n} h ago`, `${n} saat əvvəl`, `${n} ч назад`);
  return L(`${n} d ago`, `${n} gün əvvəl`, `${n} дн. назад`);
}
export const hhmm = (t: string | null | undefined) => (t ? t.slice(0, 5) : "");
