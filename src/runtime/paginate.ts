/** Generic offset-paginated async iterator. pageFn returns one page; getItems/advance describe its shape. */
export async function* paginate<TPage, TItem>(
  pageFn: (offset: number, limit: number) => Promise<TPage>,
  getItems: (page: TPage) => TItem[],
  opts: { limit?: number; startOffset?: number } = {},
): AsyncGenerator<TItem> {
  const limit = opts.limit ?? 50;
  let offset = opts.startOffset ?? 0;
  for (;;) {
    const page = await pageFn(offset, limit);
    const items = getItems(page);
    for (const it of items) yield it;
    if (items.length < limit) return;
    offset += limit;
  }
}
