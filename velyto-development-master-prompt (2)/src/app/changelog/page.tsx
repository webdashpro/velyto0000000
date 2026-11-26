import Prose from "@/components/Prose";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Changelog",
  description: "What changed on Velyto.",
  path: "/changelog/",
});

export default function Changelog() {
  return (
    <Prose title="Changelog">
      <h2>22 Nov 2026</h2>
      <ul>
        <li>34 tools across image, PDF, calculators, developer, text and media.</li>
        <li>Velyto Shop: WhatsApp catalogue as an HTML file, plus a QR poster.</li>
        <li>Velyto Study: notes, flashcards, quiz, Pomodoro, planner, resume.</li>
        <li>Velyto Business: five document types as PDF.</li>
        <li>Five guides, dark mode and Ctrl+K search.</li>
        <li>Hindi landing page (pilot).</li>
      </ul>
    </Prose>
  );
}
