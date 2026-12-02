import CountBadge from "./CountBadge";

type PageHeaderProps = {
  title: string;
  count?: number;
  countLabel?: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
};

export default function PageHeader({ title, count, countLabel, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-grc-navy">{title}</h1>
          {count !== undefined && <CountBadge count={count} label={countLabel} />}
        </div>
        {description && <p className="mt-1 text-sm text-grc-muted italic">{description}</p>}
      </div>
      {action}
    </div>
  );
}
