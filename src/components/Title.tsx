/** Headline text that ends in the SHRY full stop. A trailing "." becomes the lime dot. */
export function Title({ children }: { children: string }) {
  if (!children.endsWith(".")) return <>{children}</>;
  const text = children.slice(0, -1);
  const cut = text.lastIndexOf(" ") + 1;
  return (
    <>
      {text.slice(0, cut)}
      <span className="whitespace-nowrap">{text.slice(cut)}<span className="sr-only">.</span><i aria-hidden className="stop" /></span>
    </>
  );
}
