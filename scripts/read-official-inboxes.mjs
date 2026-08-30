const pages = [
  ["Honjo", "https://www.hisf.or.jp/en/scholarship/foreigner/"],
  ["JAIST admissions", "https://www.jaist.ac.jp/english/admissions/"],
  ["OIST admissions", "https://admissions.oist.jp/"],
  ["UTokyo IST admissions", "https://www.i.u-tokyo.ac.jp/edu/entra/entra_e.shtml"],
  ["UTokyo IST research students", "https://www.i.u-tokyo.ac.jp/edu/entra/research_students_e.shtml"],
  ["JSK lab", "https://www.jsk.t.u-tokyo.ac.jp/"],
  ["JSK access", "https://www.jsk.t.u-tokyo.ac.jp/access.html"],
  ["Embassy Nigeria education", "https://www.ng.emb-japan.go.jp/itpr_en/edu.html"],
  ["JASSO scholarships", "https://www.jasso.go.jp/en/ryugaku/scholarship_j/index.html"],
  ["Study in Japan MEXT", "https://www.studyinjapan.go.jp/en/smap-stopj-applications-research.html"],
  ["Tohoku Engineering admissions", "https://www.eng.tohoku.ac.jp/english/admission/"],
  ["Osaka ES admissions", "https://www.es.osaka-u.ac.jp/en/admission/"],
  ["NAIST prospective", "https://www.naist.jp/en/international_students/prospective_students/"],
  ["Kyoto Engineering admissions", "https://www.t.kyoto-u.ac.jp/en/admissions"],
  ["Science Tokyo admissions", "https://www.isct.ac.jp/en/001/education/graduate-school/admissions"],
  ["UTokyo IST labs", "https://www.i.u-tokyo.ac.jp/research/labs_e.shtml"],
  ["Rotary Yoneyama", "https://www.rotary-yoneyama.or.jp/english/"],
];

const found = [];
const seen = new Set();

for (const [title, url] of pages) {
  const response = await fetch("http://localhost:3000/api/hunt", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, url }),
  });
  const raw = await response.text();
  let data = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { error: raw.slice(0, 80) || `HTTP ${response.status}` };
  }
  const emails = data.emails || [];
  console.log(`${data.error ? "MISS" : "OK "} ${title} ${emails.join(", ") || data.error || "no email"}`);
  for (const email of emails) {
    if (seen.has(email)) continue;
    seen.add(email);
    found.push({
      id: email.replace(/[^a-z0-9]+/g, "-"),
      name: email.split("@")[0],
      email,
      page: url,
      title,
      notes: "Published on this official page.",
    });
  }
  await new Promise((resolve) => setTimeout(resolve, 1500));
}

const { writeFileSync } = await import("node:fs");
writeFileSync(new URL("../data/public-emails.json", import.meta.url), `${JSON.stringify(found, null, 2)}\n`);
console.log(`saved ${found.length} public inboxes`);
