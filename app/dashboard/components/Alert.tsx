export default function Alert({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-grc-red-border bg-grc-red-tint px-4 py-3 text-sm text-grc-red"
    >
      <span>{children}</span>
      {action}
    </div>
  );
}
