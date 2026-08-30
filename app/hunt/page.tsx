"use client";

import { HuntPanel } from "@/components/HuntPanel";
import { livePages } from "@/lib/live-pages";
import { useTranslation } from "react-i18next";

export default function HuntPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      <h2 className="font-serif text-2xl md:text-3xl">{t("hunt.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("hunt.intro")}</p>
      <HuntPanel items={livePages()} />
    </div>
  );
}
