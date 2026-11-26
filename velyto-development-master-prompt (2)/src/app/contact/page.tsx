import ContactForm from "@/components/ContactForm";
import Prose from "@/components/Prose";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Contact",
  description: "Report a bug, request a tool or send feedback.",
  path: "/contact/",
});

export default function Contact() {
  return (
    <Prose title="Contact" intro="Report a bug, ask for a tool or send feedback.">
      <p>Tell us which tool, which browser and device you used, and what went wrong. That helps us fix problems faster.</p>
      <ContactForm />
    </Prose>
  );
}
