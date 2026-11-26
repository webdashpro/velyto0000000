import { LazyStudy } from "@/components/LazyApps";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Velyto Study — notes, flashcards, quiz, Pomodoro, planner, resume",
  description: "Free study tools that run in your browser: notes, flashcards, quiz, Pomodoro timer, planner and resume builder.",
  path: "/study/",
});

export default function StudyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold print:hidden">Velyto Study</h1>
      <p className="muted mt-2 max-w-2xl print:hidden">
        Six simple study tools. Your notes, cards and plans are saved in this browser only. There is no account and no cloud sync.
      </p>
      <div className="card mt-6">
        <LazyStudy />
      </div>
      <div className="prose-lite mt-10 print:hidden">
        <h2>Before you rely on it</h2>
        <ul>
          <li>Data lives in your browser storage. Clearing site data, or using a private window, removes it.</li>
          <li>It does not sync between your phone and laptop.</li>
          <li>The quiz is made from your own flashcards, so it needs at least two cards.</li>
        </ul>
      </div>
    </div>
  );
}
