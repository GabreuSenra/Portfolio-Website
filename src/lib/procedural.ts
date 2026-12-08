/** Stable across reloads, input ordering, browser locale and builds. */
export function hashString(value: string) {
  let hash = 2166136261;
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function seededUnit(id: string, salt = '') {
  return hashString(id + ':' + salt) / 4294967295;
}
