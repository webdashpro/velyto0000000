import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="muted mt-2">That page does not exist.</p>
      <Link href="/tools/" className="btn btn-primary mt-6">Browse tools</Link>
    </div>
  );
}
