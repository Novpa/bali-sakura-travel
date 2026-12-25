import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Add "ja" here (plus messages/ja.json) to enable the Japanese site at /ja/*.
  locales: ["en"],
  defaultLocale: "en",
  // English lives at "/", other locales at "/<locale>".
  localePrefix: "as-needed",
});

export type AppLocale = (typeof routing.locales)[number];
