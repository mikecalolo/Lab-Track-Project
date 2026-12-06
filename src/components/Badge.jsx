import { badgeClass } from "../utils.js";

export default function Badge({ s }) {
  return <span className={"bd " + badgeClass(s)}>{s}</span>;
}