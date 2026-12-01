"use client";

import { useId, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { useLocale } from "next-intl";
import { Modal } from "@/components/ui";
import { isRtlLocale } from "@/i18n/routing";
import { filterUnits } from "@/lib/documents/units";
import "./unit-picker.css";

interface UnitPickerProps {
  id?: string;
  units: readonly string[];
  value: string;
  placeholder?: string;
  invalid?: boolean;
  /** Überschrift des Auswahl-Modals. */
  title: string;
  closeLabel: string;
  searchPlaceholder: string;
  noResultsLabel: string;
  onChange: (unit: string) => void;
}

const STROKE = 1.75;

/**
 * Einheiten-Auswahl: Der Auslöser öffnet ein Modal mit Suche und großem Raster
 * (wie „Einheit wählen“ an der Positionskarte). Ein Tipp übernimmt die Einheit
 * und schließt; es werden nur vorhandene Werte übernommen.
 */
export function UnitPicker({
  id,
  units,
  value,
  placeholder,
  invalid,
  title,
  closeLabel,
  searchPlaceholder,
  noResultsLabel,
  onChange,
}: UnitPickerProps) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const filteredUnits = filterUnits(units, query);

  function close() {
    setOpen(false);
    setQuery("");
  }

  function select(unit: string) {
    onChange(unit);
    close();
  }

  return (
    <div className="unit-picker">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="unit-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-invalid={invalid || undefined}
        onClick={() => {
          // Safari fokussiert Buttons beim Tippen nicht; das Modal gibt den Fokus hierher zurück.
          triggerRef.current?.focus({ preventScroll: true });
          setOpen(true);
        }}
      >
        {/* Einheiten sind deutsche Dokumentwerte: „Std.“ auch in RTL mit Punkt hinten. */}
        <span dir={value ? "ltr" : undefined} lang={value ? "de" : undefined}>{value || placeholder}</span>
        <ChevronDown size={17} strokeWidth={STROKE} aria-hidden />
      </button>

      <Modal
        open={open}
        onClose={close}
        dir={isRtlLocale(locale) ? "rtl" : "ltr"}
        size="sm"
        labelledBy={titleId}
        initialFocus={searchRef}
        className="unit-picker-modal"
      >
        <div className="unit-picker-head">
          <h2 id={titleId} className="unit-picker-title">{title}</h2>
          <button type="button" className="unit-picker-close" onClick={close} aria-label={closeLabel}>
            <X size={18} strokeWidth={STROKE} aria-hidden />
          </button>
        </div>
        <div className="unit-picker-body">
          <div className="unit-picker-search">
            <Search size={17} strokeWidth={STROKE} aria-hidden />
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="unit-picker-grid" role="listbox" aria-labelledby={titleId}>
            {filteredUnits.length === 0 ? (
              <div className="unit-picker-empty">{noResultsLabel}</div>
            ) : (
              filteredUnits.map((unit) => (
                <button
                  key={unit}
                  type="button"
                  className="unit-picker-option"
                  dir="ltr"
                  lang="de"
                  role="option"
                  aria-selected={unit === value}
                  onClick={() => select(unit)}
                >
                  {unit}
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
