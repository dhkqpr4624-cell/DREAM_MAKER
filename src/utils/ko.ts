const J: Record<string, [string, string]> = { 이가: ['이', '가'], 은는: ['은', '는'], 을를: ['을', '를'], 아야: ['아', '야'], 와과: ['과', '와'], 으로: ['으로', '로'], 의: ['의', '의'] };
export const josa = (w: string, k: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00, has = c >= 0 && c < 11172 && c % 28 > 0; return w + (J[k] ?? ['', ''])[has ? 0 : 1]; };
/** "{name}" and "{name:은는}" in the story text. */
export const fill = (t: string, name: string) => t.replace(/\{name(?::([^}]+))?\}/g, (_, k) => (k ? josa(name, k) : name));
