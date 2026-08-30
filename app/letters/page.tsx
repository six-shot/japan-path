"use client";

import { LettersPanel } from "@/components/LettersPanel";
import { useTranslation } from "react-i18next";

export default function LettersPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-2xl md:text-3xl">{t("letters.title")}</h2>
      <p className="max-w-2xl text-sm text-ink/70">{t("letters.intro")}</p>
      <LettersPanel />
    </div>
  );
}
