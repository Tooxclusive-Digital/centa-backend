// Jest can't load the real package (it ships only as an ES module). The
// app runs it natively; tests only need something with the same shape.
export const stripHtml = (html: string) => ({
  result: String(html ?? '').replace(/<[^>]*>/g, ''),
});
