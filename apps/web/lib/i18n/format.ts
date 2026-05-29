export function formatDzd(locale: string, amountDzd: number) {
  // DZD has no minor units in our MVP representation (integer DZD)
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "DZD",
    maximumFractionDigits: 0,
  }).format(amountDzd);
}

export function formatDateTime(locale: string, iso: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

