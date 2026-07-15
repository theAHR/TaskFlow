import { format, formatDistanceToNow } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import { toPersianDigits } from "./utils";

export function formatJalaliDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return toPersianDigits(format(d, "d MMMM yyyy", { locale: faIR }));
}

export function formatJalaliDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return toPersianDigits(format(d, "d MMMM yyyy - HH:mm", { locale: faIR }));
}

export function formatJalaliShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return toPersianDigits(format(d, "yyyy/MM/dd", { locale: faIR }));
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: faIR });
}

export function formatJalaliMonthYear(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return toPersianDigits(format(d, "MMMM yyyy", { locale: faIR }));
}
