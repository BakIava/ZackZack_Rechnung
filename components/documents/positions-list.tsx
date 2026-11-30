"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DocumentItem } from "@/types/document";
import { formatMoney } from "@/lib/format";
import "./positions-list.css";

const STROKE = 1.75;

interface PositionsListProps {
  items: DocumentItem[];
  totalAmount: number;
  /** Anfangszustand der Zeilen; Standard: eingeklappt. */
  defaultExpanded?: boolean;
}

/**
 * Positionsliste eines Dokuments. Standardmäßig eingeklappt (nur Summen und
 * „Positionen anzeigen"), damit das Detail auf einen Blick Status und Aktionen
 * zeigt. `key={doc.id}` beim Einsatz in DocDetail sorgt dafür, dass der
 * Auf/Zu-Zustand beim Wechsel des Dokuments zurückgesetzt wird.
 */
export function PositionsList({ items, totalAmount, defaultExpanded = false }: PositionsListProps) {
  const t = useTranslations("Documents");
  const [expanded, setExpanded] = useState(defaultExpanded);

  const visibleItems = expanded ? items : [];
  const netTotal = items.reduce((sum, item) => sum + item.totalAmount, 0);
  const taxGroups = [...items.reduce((groups, item) => {
    if (item.taxAmount === 0) return groups;
    groups.set(item.taxRate, (groups.get(item.taxRate) ?? 0) + item.taxAmount);
    return groups;
  }, new Map<number, number>())].sort(([a], [b]) => b - a);

  return (
    <div className="hpos">
      {visibleItems.map((item) => (
        <div
          className={`hpos-row${item.additionalDescriptionDe?.trim() ? " hpos-row--with-description" : ""}`}
          key={item.position}
        >
          <div className="hpos-row-body">
            <div className="hpos-desc">{item.descriptionDe}</div>
            {item.additionalDescriptionDe?.trim() && (
              <div className="hpos-additional-description" dir="ltr" lang="de">
                {item.additionalDescriptionDe}
              </div>
            )}
            <div className="hpos-qty">
              {item.amount} {item.unit} · {formatMoney(item.unitPrice)}
              {item.taxAmount !== 0 ? ` · ${item.taxRate} %` : ""}
            </div>
          </div>
          <div className="hpos-sum">{formatMoney(item.totalAmount)}</div>
        </div>
      ))}

      <button
        type="button"
        className="hpos-more"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? (
          <ChevronUp size={15} strokeWidth={STROKE} />
        ) : (
          <ChevronDown size={15} strokeWidth={STROKE} />
        )}
        {expanded ? t("hidePositions") : t("showPositions", { n: items.length })}
      </button>

      <div className="hpos-total">
        <span className="hpos-total-l">
          {t("netTotal")} <span className="hpos-total-net">{t("mNet")}</span>
        </span>
        <span className="hpos-total-v">{formatMoney(netTotal)}</span>
      </div>
      {taxGroups.map(([rate, amount]) => (
        <div className="hpos-total" key={rate}>
          <span className="hpos-total-l">{t("vatRate", { rate })}</span>
          <span className="hpos-total-v">{formatMoney(amount)}</span>
        </div>
      ))}
      {taxGroups.length > 0 && (
        <div className="hpos-total">
          <span className="hpos-total-l">{t("total")}</span>
          <span className="hpos-total-v">{formatMoney(totalAmount)}</span>
        </div>
      )}
    </div>
  );
}
