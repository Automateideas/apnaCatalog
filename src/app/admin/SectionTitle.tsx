/**
 * A section heading on the admin page, with its count as quiet figures. When the section holds
 * something waiting for the admin, a small price-tag dot sits in front: the one signal on the page.
 */
export function SectionTitle({
  children,
  count,
  attention = false,
}: {
  children: React.ReactNode;
  count?: number;
  /** True when items in this section wait for a decision. */
  attention?: boolean;
}) {
  return (
    <h2 className="flex items-center gap-2 text-lg font-medium text-slate-900">
      {attention && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-tag" />}
      {children}
      {count !== undefined && (
        <span className="text-sm font-normal text-slate-500 tabular-nums">{count.toLocaleString("en-IN")}</span>
      )}
      {attention && <span className="sr-only">(needs attention)</span>}
    </h2>
  );
}
