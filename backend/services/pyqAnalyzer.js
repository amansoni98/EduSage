export const analyzeTopicFrequency = (text) => {
  const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 4);
  const freq = {};

  const stopWords = new Set(['which', 'where', 'what', 'that', 'with', 'from', 'this', 'have', 'been', 'will', 'when', 'they', 'their', 'there', 'these', 'those', 'could', 'would', 'should', 'about', 'above', 'after', 'before', 'between', 'through', 'during', 'explain', 'describe', 'discuss', 'define', 'write', 'short', 'note', 'answer', 'question', 'marks', 'unit', 'chapter']);

  words.forEach(word => {
    if (!stopWords.has(word) && isNaN(word)) {
      freq[word] = (freq[word] || 0) + 1;
    }
  });

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([term, count]) => ({ term, count }));
};
