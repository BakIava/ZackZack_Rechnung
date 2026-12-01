import type { Ref, TextareaHTMLAttributes } from "react";
import "./growing-textarea.css";

interface GrowingTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows"> {
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * Mehrzeiliges Textfeld, das umbricht und mit dem Text wächst (CSS
 * `field-sizing: content`). Rahmen, Abstände und Schrift liefert die Klasse
 * des Aufrufers; ältere Browser zeigen drei Zeilen mit Scrollbalken.
 */
export function GrowingTextarea({ ref, className, ...props }: GrowingTextareaProps) {
  return (
    <textarea
      ref={ref}
      rows={3}
      className={className ? `growing-textarea ${className}` : "growing-textarea"}
      {...props}
    />
  );
}
