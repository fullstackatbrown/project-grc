import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const CONTROL =
  "rounded-md border border-grc-border bg-grc-surface px-3 py-2.5 text-sm text-grc-text outline-none transition-colors placeholder:text-grc-muted/70 focus:border-grc-teal-dark";

export const LABEL = "mb-1.5 block text-xs font-bold text-grc-muted";

type FieldProps = {
  label: React.ReactNode;
  htmlFor: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
};

export default function Field({ label, htmlFor, error, className = "", children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={LABEL}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-xs text-grc-red first-letter:uppercase">
          {error}
        </p>
      )}
    </div>
  );
}

type Inline = { inline?: boolean };

function controlClass(inline: boolean | undefined, className: string) {
  return `${CONTROL} ${inline ? "" : "w-full"} ${className}`;
}

export function Input({ inline, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & Inline) {
  return <input className={controlClass(inline, className)} {...props} />;
}

export function Select({ inline, className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement> & Inline) {
  return <select className={controlClass(inline, `cursor-pointer ${className}`)} {...props} />;
}

export function Textarea({ inline, className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & Inline) {
  return <textarea className={controlClass(inline, className)} {...props} />;
}
