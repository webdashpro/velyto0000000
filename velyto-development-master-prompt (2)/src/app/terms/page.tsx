import Prose from "@/components/Prose";
import { buildMeta } from "@/lib/seo";
import { LAST_UPDATED_LABEL } from "@/lib/site";

export const metadata = buildMeta({
  title: "Terms of use",
  description: "Simple terms for using Velyto.",
  path: "/terms/",
});

export default function Terms() {
  return (
    <Prose title="Terms of use" intro={`Last updated ${LAST_UPDATED_LABEL}`}>
      <h2>Using Velyto</h2>
      <p>You may use Velyto for personal and business work, free of charge. No account is required.</p>
      <h2>No warranty</h2>
      <p>
        The tools are provided as they are. We try to make them correct, but results can contain errors or differ by browser. Check important output, such as exam photos, invoices, tax amounts and loan figures, before you rely on it.
      </p>
      <h2>Not professional advice</h2>
      <p>Calculators (GST, EMI, BMI, CGPA) give estimates. They are not tax, financial, legal or medical advice.</p>
      <h2>Your content</h2>
      <p>You are responsible for the files you process and for having the right to use them. We do not receive or store them.</p>
      <h2>Acceptable use</h2>
      <p>Do not use Velyto to break the law, to create misleading documents or to harm others.</p>
      <h2>Changes</h2>
      <p>We may change or remove tools. The date at the top of this page shows when these terms were last updated.</p>
    </Prose>
  );
}
