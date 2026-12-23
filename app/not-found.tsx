import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="font-heading text-lg font-semibold">Page not found</p>
      <p className="max-w-sm text-sm text-muted-foreground">The link may be old, or the page may have moved.</p>
      <Link href="/" className="text-sm font-medium text-primary hover:underline">
        Go to the home page
      </Link>
    </div>
  );
}
