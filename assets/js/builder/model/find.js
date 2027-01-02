/* Finds things by name. An entry is { label, group, words, run, near }; near
   ones belong to what is chosen and win a tie. Every word
   typed must appear; names that start with it come first. */
export function findIn(list, typed, max = 40) {
  const want = typed.toLowerCase().split(/\s+/).filter(Boolean);
  if (!want.length) return [];
  const score = (x) => {
    const name = x.label.toLowerCase(), all = `${name} ${x.group.toLowerCase()} ${(x.words || '').toLowerCase()}`;
    let n = 0;
    for (const w of want) { if (!all.includes(w)) return 0; n += name === w ? 9 : name.startsWith(w) ? 6 : new RegExp(`\\b${w.replace(/[^\w]/g, '.')}`).test(name) ? 4 : name.includes(w) ? 2 : 1; }
    return n + (x.near ? 0.5 : 0);
  };
  return list.map((x) => [score(x), x]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, max).map(([, x]) => x);
}
