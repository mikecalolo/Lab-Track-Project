// Small message box. kind is "er" (error) or "ok" (success). Renders nothing when empty.
export default function Msg({ kind = "er", children }) {
  if (!children) return null;
  return (
    <div className={"msg " + kind} role={kind === "er" ? "alert" : "status"}>
      {children}
    </div>
  );
}