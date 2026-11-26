import Prose from "@/components/Prose";
import { buildMeta } from "@/lib/seo";
import { LAST_UPDATED_LABEL } from "@/lib/site";

export const metadata = buildMeta({
  title: "Privacy",
  description: "What Velyto receives and what stays on your device.",
  path: "/privacy/",
});

export default function Privacy() {
  return (
    <Prose title="Privacy" intro={`Last updated ${LAST_UPDATED_LABEL}`}>
      <h2>No account required</h2>
      <p>Velyto has no sign-up or login. We do not know who you are.</p>
      <h2>Your files</h2>
      <p>
        Images, PDFs, audio, video and text you use in a tool are processed inside your browser. They are not sent to Velyto. Closing the tab removes them from memory.
      </p>
      <h2>What we actually receive</h2>
      <ul>
        <li>Standard web server logs from our hosting provider (such as IP address, page requested and browser type). We do not use them to identify individuals.</li>
        <li>Messages you choose to send through the contact form: your name, email and message.</li>
        <li>If page-view analytics is switched on, we use Plausible, which does not use cookies and does not track you across sites.</li>
      </ul>
      <h2>What is stored in your browser</h2>
      <ul>
        <li>Theme choice (light or dark).</li>
        <li>Your to-do list, study notes, flashcards, planner and resume draft, only if you use those tools.</li>
      </ul>
      <p>This data stays on your device. You can remove it by clearing site data in your browser.</p>
      <h2>Third parties</h2>
      <p>The site is hosted on a third-party platform. Velyto shows no ads and does not sell data.</p>
      <h2>Contact</h2>
      <p>Questions about privacy? Use the contact page.</p>
    </Prose>
  );
}
