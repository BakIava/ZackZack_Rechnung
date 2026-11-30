import { setRequestLocale } from "next-intl/server";
import { LoginFlow } from "@/components/login/login-flow";
import { routing, isRtlLocale } from "@/i18n/routing";

interface LoginPageProps {
  params: Promise<{ locale: string }>;
}

/** Angemeldete Nutzer leitet die Middleware vorher ins Dashboard bzw. Setup. */
export default async function LoginPage({ params }: LoginPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";

  return <LoginFlow dir={dir} locale={locale} />;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
