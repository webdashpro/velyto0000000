import Link from "next/link";
import Prose from "@/components/Prose";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Pricing — free",
  description: "Everything on Velyto is free. No ads, no sign-up, no paid plan.",
  path: "/pricing/",
});

export default function Pricing() {
  return (
    <Prose title="Pricing" intro="Everything is free.">
      <p>All five Velyto products and all 34 tools are free to use. There are no ads, no sign-up and no paid plan.</p>
      <table>
        <thead><tr><th>Item</th><th>Price</th></tr></thead>
        <tbody>
          <tr><td>Tools (34)</td><td>Free</td></tr>
          <tr><td>Media</td><td>Free</td></tr>
          <tr><td>Shop catalogue builder</td><td>Free</td></tr>
          <tr><td>Study</td><td>Free</td></tr>
          <tr><td>Business documents</td><td>Free</td></tr>
        </tbody>
      </table>
      <p>Because the tools run in your browser, running them costs very little. That is why they can stay free.</p>
      <p><Link href="/tools/">Start with a tool</Link></p>
    </Prose>
  );
}
