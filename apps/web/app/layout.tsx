import "./globals.css";
import { cookies } from "next/headers";
import { ToastProvider } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata = {
  title: "SafeRoad — Algeria Traffic Enforcement Platform",
  description: "Automated traffic violation enforcement across Algeria. From camera capture to fine delivery in under 2 seconds.",
  keywords: ["traffic", "violations", "Algeria", "enforcement", "ANPR"],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await cookies()).get("NEXT_LOCALE")?.value ?? "fr";
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className={cn("font-sans", inter.variable)}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ToastProvider>
          {children}
          <Toaster />
        </ToastProvider>
      </body>
    </html>
  );
}
