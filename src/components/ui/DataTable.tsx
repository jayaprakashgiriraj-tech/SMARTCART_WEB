import type { ReactNode } from 'react'

export interface DataTableColumn<T> {
  key: string
  header: string
  align?: 'left' | 'center' | 'right'
  render: (row: T) => ReactNode
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyText?: string
  highlightRow?: (row: T) => boolean
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyText = 'No records available.',
  highlightRow,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-[20px] border border-[#ECEFF8] bg-white shadow-xs">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#ECEFF8] bg-[#FAFBFF]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#7A8398] ${
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#ECEFF8]">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-10 text-center text-sm text-[#7A8398]"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const highlighted = highlightRow?.(row) ?? false
              return (
                <tr
                  key={rowKey(row)}
                  className={`transition-colors hover:bg-[#FAFBFF] ${
                    highlighted ? 'bg-[#EEF0FF]/45' : ''
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 text-[#1E2135] ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
