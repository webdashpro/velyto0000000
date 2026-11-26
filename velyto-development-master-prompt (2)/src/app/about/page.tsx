import Link from "next/link";
import Prose from "@/components/Prose";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "About Velyto",
  description: "Velyto is a free, browser-first set of tools made by one person in India.",
  path: "/about/",
});

export default function About() {
  return (
    <Prose title="About Velyto" intro="Free tools that run in your browser.">
      <p>
        Velyto is built and maintained by Ayan, a 14-year-old developer in India. It started with a simple problem: many everyday tasks, like shrinking a photo for an exam form or merging two PDFs, push you to upload private files to a stranger&apos;s server or create an account.
      </p>
      <h2>How it works</h2>
      <p>
        Velyto is a static website. There is no server that receives your files. Each tool runs in your browser using built-in features such as canvas, Web Crypto and MediaRecorder, plus the open-source libraries pdf-lib and qrcode.
      </p>
      <h2>Five products</h2>
      <ul>
        <li><Link href="/tools/">Tools</Link>: 34 utilities for images, PDFs, calculators, developers and text.</li>
        <li><Link href="/media/">Media</Link>: video, image and audio conversion.</li>
        <li><Link href="/shop/">Shop</Link>: a WhatsApp catalogue builder.</li>
        <li><Link href="/study/">Study</Link>: notes, flashcards, quiz, Pomodoro, planner and resume builder.</li>
        <li><Link href="/business/">Business</Link>: invoices and other documents as PDF.</li>
      </ul>
      <h2>Honest limits</h2>
      <ul>
        <li>No accounts, cloud sync or hosted shop links. These need a server.</li>
        <li>Quality of results depends on your browser and device.</li>
        <li>The Hindi version is a small pilot. See <Link href="/hi/">हिंदी</Link>.</li>
      </ul>
      <p>Found a bug or have an idea? Use the <Link href="/contact/">contact page</Link>.</p>
    </Prose>
  );
}
