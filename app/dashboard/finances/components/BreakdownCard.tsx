import Badge from "../../components/Badge";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import PieChart, { type PieSlice } from "../../components/PieChart";

type BreakdownCardProps = {
  title: string;
  badge?: string;
  slices: PieSlice[];
  emptyText: string;
};

export default function BreakdownCard({ title, badge, slices, emptyText }: BreakdownCardProps) {
  return (
    <Card title={title} action={badge && <Badge tone="teal">{badge}</Badge>}>
      {slices.length === 0 ? (
        <EmptyState>{emptyText}</EmptyState>
      ) : (
        <PieChart slices={slices} valueFormat="cents" ariaLabel={title} />
      )}
    </Card>
  );
}
