import { transactionDate } from "@/app/lib/dashboard/derive";
import {
  EXPENSE_CATEGORY_LABELS,
  INCOME_SOURCE_LABELS,
  formatCents,
  type EventId,
  type Transaction,
} from "@/types/dashboard";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import { formatDisplayDate } from "../../components/overview/utils";
import { Td, Th } from "../../components/Table";
import { transactionKey } from "./types";

type TransactionTableProps = {
  transactions: Transaction[];
  eventNames: ReadonlyMap<EventId, string>;
  deletingKey: string | null;
  emptyText: string;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
};

const KIND_STYLES = {
  income: { label: "Income", tone: "teal", amount: "text-grc-teal-ink", sign: "+" },
  expense: { label: "Expense", tone: "navy", amount: "text-grc-text", sign: "−" },
} as const;

export default function TransactionTable({
  transactions,
  eventNames,
  deletingKey,
  emptyText,
  onEdit,
  onDelete,
}: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <EmptyState>{emptyText}</EmptyState>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>
            <Th>Date</Th>
            <Th>Description</Th>
            <Th>Type</Th>
            <Th>Category</Th>
            <Th className="text-right">Amount</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const style = KIND_STYLES[transaction.kind];
            const category =
              transaction.kind === "income"
                ? INCOME_SOURCE_LABELS[transaction.source]
                : EXPENSE_CATEGORY_LABELS[transaction.category];
            const eventName =
              transaction.kind === "expense" && transaction.eventId
                ? eventNames.get(transaction.eventId)
                : undefined;
            const key = transactionKey(transaction);
            const deleting = deletingKey === key;

            return (
              <tr
                key={key}
                onClick={() => onEdit(transaction)}
                className="group cursor-pointer border-b border-grc-border last:border-b-0 hover:bg-grc-hover"
              >
                <Td className="text-xs whitespace-nowrap text-grc-muted tabular-nums">
                  {formatDisplayDate(transactionDate(transaction))}
                </Td>
                <Td>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onEdit(transaction);
                    }}
                    className="cursor-pointer text-left text-sm font-bold text-grc-text hover:text-grc-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal"
                  >
                    {transaction.description}
                  </button>
                  {eventName && <div className="text-xs text-grc-muted">for {eventName}</div>}
                </Td>
                <Td>
                  <Badge tone={style.tone}>{style.label}</Badge>
                </Td>
                <Td>
                  <Badge tone="muted">{category}</Badge>
                </Td>
                <Td className={`text-right text-sm font-bold whitespace-nowrap tabular-nums ${style.amount}`}>
                  {style.sign}
                  {formatCents(transaction.amount)}
                </Td>
                <Td>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDelete(transaction);
                    }}
                    disabled={deletingKey !== null}
                    aria-label={`Delete ${transaction.description}`}
                  >
                    {deleting ? "Deleting…" : "Delete"}
                  </Button>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
