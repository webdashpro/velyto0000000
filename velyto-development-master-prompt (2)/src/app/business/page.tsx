import { LazyBusiness } from "@/components/LazyApps";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Velyto Business — invoice, bill, quotation, receipt, expense PDF",
  description: "Make an invoice, bill, quotation, receipt or expense report and download it as a PDF. Free, no account.",
  path: "/business/",
});

export default function BusinessPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Velyto Business</h1>
      <p className="muted mt-2 max-w-2xl">
        Fill in the form and download a clean PDF. Totals are calculated for you. Nothing is uploaded or stored.
      </p>
      <div className="card mt-6">
        <LazyBusiness />
      </div>
      <div className="prose-lite mt-10">
        <h2>Good to know</h2>
        <ul>
          <li>Dates start from today. The due date or validity date is set 14 days after the document date, and you can change it.</li>
          <li>The tax line is a simple percentage on the subtotal. It is not a full GST invoice with HSN codes or per-item rates.</li>
          <li>Each page is built fresh. Close it and the details are gone, so download your PDF first.</li>
        </ul>
      </div>
    </div>
  );
}
