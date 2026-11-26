import Link from "next/link";
import Prose from "@/components/Prose";

export const metadata = { title: "Thanks | Velyto", robots: { index: false, follow: false } };

export default function Thanks() {
  return (
    <Prose title="Thank you">
      <p>Your message has been sent.</p>
      <p><Link href="/tools/">Back to tools</Link></p>
    </Prose>
  );
}
