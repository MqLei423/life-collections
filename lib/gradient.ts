// Deterministically pick a gradient from a name.
// Same name -> same gradient, so covers feel stable across reloads.
const GRADIENTS = [
  "from-teal-400 to-cyan-600",
  "from-indigo-400 to-purple-600",
  "from-amber-400 to-orange-600",
  "from-rose-400 to-pink-600",
  "from-emerald-400 to-teal-600",
  "from-sky-400 to-blue-600",
];

export function gradientFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}