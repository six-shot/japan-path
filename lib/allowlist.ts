const SUFFIXES = [
  ".ac.jp",
  ".go.jp",
  ".lg.jp",
  "studyinjapan.go.jp",
  "jasso.go.jp",
  "mext.go.jp",
  "emb-japan.go.jp",
  "mofa.go.jp",
  "hisf.or.jp",
  "rotary-yoneyama.or.jp",
  "waseda.jp",
  "oist.jp",
  "naist.jp",
  "aist.go.jp",
  "riken.jp",
];

export function hostAllowed(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return SUFFIXES.some((suffix) => host === suffix.replace(/^\./, "") || host.endsWith(suffix.startsWith(".") ? suffix : `.${suffix}`));
  } catch {
    return false;
  }
}
