import { LazyShop } from "@/components/LazyApps";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Velyto Shop — WhatsApp catalogue builder",
  description: "Make a product catalogue for WhatsApp. Download it as one HTML file and a QR poster. Free, no account.",
  path: "/shop/",
});

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Velyto Shop</h1>
      <p className="muted mt-2 max-w-2xl">
        Build a simple product catalogue with an &quot;Order on WhatsApp&quot; button on every item. You get a standalone HTML file and a printable QR poster.
      </p>
      <div className="card mt-6">
        <LazyShop />
      </div>
      <div className="prose-lite mt-10">
        <h2>How it works</h2>
        <ol>
          <li>Enter your shop name and WhatsApp number with country code.</li>
          <li>Add products with a name, price and optional photo.</li>
          <li>Download the catalogue file and the QR poster.</li>
        </ol>
        <h2>What this is not</h2>
        <p>
          Velyto has no server, so there are no shop accounts, no public shop directory and no hosted links. The catalogue is a file you own and share yourself.
        </p>
      </div>
    </div>
  );
}
