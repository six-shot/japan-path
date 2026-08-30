import { watchlist } from "@/lib/content";
import { HuntPanel } from "@/components/HuntPanel";

export default function HuntPage() {
  return (
    <div className="space-y-5">
      <h2 className="font-serif text-3xl">Hunt</h2>
      <p className="max-w-2xl text-sm text-ink/70">
        Scan official scholarship and university pages. New emails, dates, and openings are saved here. Turn on notifications if you want a ping.
      </p>
      <HuntPanel items={watchlist} />
    </div>
  );
}
