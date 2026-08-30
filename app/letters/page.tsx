import { LettersPanel } from "@/components/LettersPanel";

export default function LettersPage() {
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Letters</h2>
      <p className="max-w-2xl text-sm text-ink/70">
        Use a template now. If you later add an API key, AI can rewrite each letter for that professor. Edit, send from your own mail, then log it.
      </p>
      <LettersPanel />
    </div>
  );
}
