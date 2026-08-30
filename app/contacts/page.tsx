import { contacts } from "@/lib/content";
import { PullBox } from "@/components/PullBox";

export default function ContactsPage() {
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Official emails</h2>
      <p className="max-w-2xl text-sm text-ink/70">
        These are published office addresses, not harvested professor lists. Paste one lab page below to read emails on that page only.
      </p>
      {contacts.map((item) => (
        <article key={item.id} className="rounded-xl bg-paper px-5 py-4 shadow-sm">
          <h3 className="font-serif text-lg">{item.name}</h3>
          <p className="text-sm text-ink/70">
            {item.role} · {item.organization}
          </p>
          <a className="mt-1 block text-sm text-pine underline" href={`mailto:${item.email}`}>
            {item.email}
          </a>
          {item.page ? (
            <a className="mt-1 block text-sm text-pine underline" href={item.page} target="_blank" rel="noreferrer">
              Source page
            </a>
          ) : null}
          <p className="mt-2 text-sm text-ink/70">{item.notes}</p>
        </article>
      ))}
      <PullBox />
    </div>
  );
}
