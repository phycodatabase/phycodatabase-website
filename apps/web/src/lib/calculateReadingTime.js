export const calculateReadingTime = (text) => {
  if (!text) return 1;
  // Strip HTML tags for accurate word count if content has HTML
  const plainText = text.replace(/<[^>]*>?/gm, '');
  const wordCount = plainText.trim().split(/\s+/).length;
  // Assume 200 words per minute
  const readingTime = Math.ceil(wordCount / 200);
  return readingTime > 0 ? readingTime : 1;
};