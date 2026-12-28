import type { ReactNode } from "react";

/**
 * A ruled table. On a phone each row becomes a small block with its own labels, so nothing
 * scrolls sideways; the roles are written out because changing `display` would drop them.
 */
export function DataTable({
  columns,
  rows,
  caption,
  labelledBy,
}: {
  columns: readonly string[];
  /** The first cell of a row is its heading. */
  rows: readonly { key: string; cells: readonly ReactNode[] }[];
  caption?: string;
  labelledBy?: string;
}) {
  return (
    <table className="hub-data" role="table" aria-labelledby={labelledBy}>
      {caption ? <caption>{caption}</caption> : null}
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((column) => (
            <th scope="col" role="columnheader" key={column}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(({ key, cells }) => (
          <tr role="row" key={key}>
            {cells.map((cell, index) =>
              index === 0 ? (
                <th scope="row" role="rowheader" key={columns[index]}>
                  {cell}
                </th>
              ) : (
                <td role="cell" key={columns[index]} data-label={columns[index]}>
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
