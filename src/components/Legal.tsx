import { Light } from "@/components/Light";
import { PageHero } from "@/components/PageHero";

export function Legal({ title, path, updated, children }: { title: string; path: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero path={path} crumbs={[{ label: "Home", href: "/" }, { label: title }]} lines={[title]} lead={`Last updated ${updated}.`} compact />
      <Light><div className="wrap space"><div className="prose-legal max-w-[44rem]">{children}</div></div></Light>
    </>
  );
}
