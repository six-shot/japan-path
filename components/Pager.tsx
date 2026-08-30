"use client";

import { useTranslation } from "react-i18next";

export const PAGE_SIZE = 7;

export function pageRows<T>(items: T[], page: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return {
    pages,
    current,
    rows: items.slice((current - 1) * size, current * size),
  };
}

export function Pager({
  page,
  pages,
  total,
  onChange,
}: {
  page: number;
  pages: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const { t } = useTranslation();
  if (total <= PAGE_SIZE) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
      <p className="text-sm text-ink/60">
        {t("pager.showing", { page, pages, total })}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md border border-ink/20 px-3 py-1 text-sm disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          {t("pager.prev")}
        </button>
        <button
          type="button"
          className="btn-red px-3 py-1 text-sm disabled:opacity-40"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          {t("pager.next")}
        </button>
      </div>
    </div>
  );
}
