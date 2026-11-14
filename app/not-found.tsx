import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center bg-background px-6 py-24 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-3 text-4xl font-light text-foreground md:text-5xl">Page not found</h1>
      <p className="mt-4 max-w-md text-sm text-text-secondary">The page you are looking for has moved or no longer exists.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white hover:bg-accent-hover">
          Back to Home <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/collection" className="rounded-full border border-border px-6 py-3 text-sm text-foreground hover:border-accent hover:text-accent">
          View Collection
        </Link>
      </div>
    </section>
  );
}
