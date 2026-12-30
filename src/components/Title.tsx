/** Section headline. On light sections a band of light sweeps across it as it enters. */
export function Title({ children }: { children: string }) {
  return <span className="lit">{children}</span>;
}
