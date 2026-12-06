import { Children } from "react";

// Reusable table. Pass the <tr> rows as children; shows `empty` when there are none.
export default function DataTable({ heads, empty = "No records found.", children }) {
  const rows = Children.toArray(children);
  return (
    <div className="tw">
      <table>
        <thead>
          <tr>
            {heads.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows
          ) : (
            <tr>
              <td colSpan={heads.length} style={{ color: "var(--m)" }}>
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}