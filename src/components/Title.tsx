/** Section headline. On light sections it comes up out of the paper as it enters. Headlines end without a full stop. */
export function Title({ children }: { children: string }) {
  return <span className="lit">{children.replace(/\.$/, "")}</span>;
}
