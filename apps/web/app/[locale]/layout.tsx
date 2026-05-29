export const metadata = {
  title: "SafeRoad",
  description: "Automated traffic violation enforcement platform",
};

const SUPPORTED_LOCALES = ["ar", "fr", "en"] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Validate locale param to avoid confusing routes. Root layout sets html lang/dir via cookie.
  const { locale: raw } = await params;
  const locale = (SUPPORTED_LOCALES as readonly string[]).includes(raw) ? (raw as Locale) : "fr";

  return (
    <div data-locale={locale} className="min-h-screen">
      {children}
    </div>
  );
}

