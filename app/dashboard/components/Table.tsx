import type { TdHTMLAttributes, ThHTMLAttributes } from "react";

export function Th({ className = "", ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={`border-b border-grc-border bg-grc-surface px-5.5 py-3 text-left text-xs font-bold text-grc-muted ${className}`}
      {...props}
    />
  );
}

export function Td({ className = "", ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={`px-5.5 py-3.5 align-middle ${className}`} {...props} />;
}
