import { cn } from "@/lib/utils";

export interface DataTableColumn {
  header: string;
  width: string;
  align?: "start" | "center" | "end";
  className?: string;
}

interface DataTableProps {
  columns: DataTableColumn[];
  children: React.ReactNode;
  className?: string;
}

const alignClass = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

export function DataTable({ columns, children, className }: DataTableProps) {
  return (
    <div className={cn("overflow-x-auto rounded-lg border bg-card elevation-1", className)}>
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          {columns.map((col, i) => (
            <col key={i} style={{ width: col.width }} />
          ))}
        </colgroup>
        <thead>
          <tr className="border-b bg-muted/40">
            {columns.map((col, i) => (
              <th
                key={i}
                className={cn(
                  "px-4 py-3.5 text-sm font-semibold text-muted-foreground whitespace-nowrap",
                  alignClass[col.align ?? "start"],
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

interface DataTableRowProps {
  children: React.ReactNode;
  className?: string;
}

export function DataTableRow({ children, className }: DataTableRowProps) {
  return (
    <tr className={cn("border-b last:border-0 transition-colors hover:bg-muted/50", className)}>
      {children}
    </tr>
  );
}

interface DataTableCellProps {
  children: React.ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
  colSpan?: number;
}

export function DataTableCell({ children, align = "start", className, colSpan }: DataTableCellProps) {
  return (
    <td className={cn("px-4 py-3.5 align-middle", alignClass[align], className)} colSpan={colSpan}>
      {children}
    </td>
  );
}
