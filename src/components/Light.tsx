import type * as React from "react";

/** A light stretch of page. Tells the nav when it is underneath. */
export function Light({ children }: { children: React.ReactNode }) {
  return <div className="light" data-ground="light">{children}</div>;
}
