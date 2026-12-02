"use client";

import { useRef, useState } from "react";

type CSVImportButtonProps = {
  onImport: (file: File) => Promise<string>;
};

export default function CSVImportButton({ onImport }: CSVImportButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      window.alert(await onImport(file));
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not import this CSV file.");
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleChange}
        aria-label="Choose a CSV file to import"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={importing}
        className="rounded border border-grc-border bg-white px-4 py-2 text-sm font-medium text-grc-navy transition-colors hover:bg-grc-surface disabled:cursor-wait disabled:opacity-60"
      >
        {importing ? "Importing…" : "Import CSV"}
      </button>
    </>
  );
}
