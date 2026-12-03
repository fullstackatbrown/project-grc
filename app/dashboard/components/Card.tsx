type CardProps = {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export default function Card({ title, action, className = "", children }: CardProps) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-grc-border bg-white shadow-sm ${className}`}
    >
      <header className="flex items-center justify-between gap-3 border-b border-grc-border px-5.5 py-4">
        <h2 className="m-0 text-sm font-bold text-grc-text">
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}
