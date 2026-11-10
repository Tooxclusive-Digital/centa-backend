// Jest can't load the real package (it ships only as an ES module). Same
// behaviour for what the app uses: map with a concurrency limit, in order.
export default async function pMap<T, R>(
  input: Iterable<T>,
  mapper: (item: T, index: number) => R | Promise<R>,
  { concurrency = Infinity }: { concurrency?: number } = {},
): Promise<R[]> {
  const items = Array.from(input);
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await mapper(items[index], index);
    }
  };
  const workers = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: workers }, worker));
  return results;
}
