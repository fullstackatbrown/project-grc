import { transactionDate } from "@/app/lib/dashboard/derive";
import {
  EXPENSE_CATEGORY_LABELS,
  INCOME_SOURCE_LABELS,
  formatCents,
  type EventId,
  type Transaction,
} from "@/types/dashboard";
import { formatDisplayDate } from "../../components/overview/utils";
import { transactionKey } from "./types";

type TransactionTableProps = {
  transactions: Transaction[];
  eventNames: ReadonlyMap<EventId, string>;
  deletingKey: string | null;
  emptyText: string;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
};

const TH_BASE = "border-b border-grc-border bg-grc-surface px-5.5 py-3 font-mono text-[10px] font-medium tracking-[0.12em] uppercase";
const TH = `${TH_BASE} text-left`;

const KIND_STYLES = {
  income: { label: "Income", badge: "bg-grc-teal/10 text-[#1a9aaa]", amount: "text-[#1a9aaa]", sign: "+" },
  expense: { label: "Expense", badge: "bg-grc-navy/8 text-grc-navy", amount: "text-grc-text", sign: "−" },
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
      <div className="px-5 py-10 text-center font-mono text-[13px] tracking-[0.04em] text-grc-muted">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr className="text-grc-muted">
            <th className={TH}>Date</th>
            <th className={TH}>Description</th>
            <th className={TH}>Type</th>
            <th className={TH}>Category</th>
            <th className={`${TH_BASE} text-right`}>Amount</th>
            <th className={`${TH} text-grc-red`}>
              <span className="sr-only">Actions: </span>Delete
            </th>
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
                className="group cursor-pointer border-b border-grc-border last:border-b-0 hover:bg-[#f0f5ff]"
              >
                <td className="px-5.5 py-4 align-middle font-mono text-[12px] whitespace-nowrap text-grc-muted">
                  {formatDisplayDate(transactionDate(transaction))}
                </td>
                <td className="px-5.5 py-4 align-middle">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onEdit(transaction);
                    }}
                    className="cursor-pointer text-left text-[14px] font-semibold text-grc-text hover:text-grc-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal"
                  >
                    {transaction.description}
                  </button>
                  {eventName && <div className="text-xs text-grc-muted">for {eventName}</div>}
                  <div className="font-mono text-[9px] tracking-[0.06em] text-grc-teal opacity-0 transition-opacity group-hover:opacity-100">
                    click to edit
                  </div>
                </td>
                <td className="px-5.5 py-4 align-middle">
                  <span
                    className={`inline-block rounded-[3px] px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-[0.04em] ${style.badge}`}
                  >
                    {style.label}
                  </span>
                </td>
                <td className="px-5.5 py-4 align-middle">
                  <span className="inline-block rounded-[3px] border border-[#c0e8ed] bg-[#e6f5f7] px-2 py-0.5 font-mono text-[11px] text-[#1a7a87]">
                    {category}
                  </span>
                </td>
                <td
                  className={`px-5.5 py-4 text-right align-middle font-mono text-[13.5px] font-medium whitespace-nowrap ${style.amount}`}
                >
                  {style.sign}
                  {formatCents(transaction.amount)}
                </td>
                <td className="px-5.5 py-4 align-middle">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDelete(transaction);
                    }}
                    disabled={deletingKey !== null}
                    aria-label={`Delete ${transaction.description}`}
                    className="cursor-pointer rounded border border-grc-red/35 bg-grc-red/10 px-3 py-1.5 text-[11.5px] leading-none font-semibold whitespace-nowrap text-grc-red transition-colors enabled:hover:border-grc-red enabled:hover:bg-grc-red enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deleting ? "Deleting…" : "Delete"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
