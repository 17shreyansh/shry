import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export default function NotFound() {
  return (
    <div className="min-h-[80svh]">
      <PageHero path="/" crumbs={[{ label: "Home", href: "/" }, { label: "Not found" }]} lines={["This page", "isn't here."]} lead="It may have moved, or the link may be wrong." actions={<Link href="/" className="btn">Back to home</Link>} />
    </div>
  );
}
