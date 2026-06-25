import NodeCache from 'node-cache';

const stdTTL = 5 * 60; // 5 دقايق
const checkperiod = 2 * 60;

export const cache = new NodeCache({ stdTTL, checkperiod });

// node-cache مفيهاش delete-by-pattern جاهزة، فبنفلتر المفاتيح بالـ prefix يدويًا
export function invalidateByPrefix(prefix: string): void {
  const keys = cache.keys().filter((k) => k.startsWith(prefix));
  if (keys.length) cache.del(keys);
}