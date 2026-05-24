
import natural from 'natural';
import { getModel } from '../config/gemini.js';
import { analyzeTopicFrequency } from './pyqAnalyzer.js';

// ---------------- CLEAN TEXT ----------------

const cleanExtractedText = (text) => {
  if (!text) return '';

  return text
    .replace(/Scanned by TapScanner/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/[^\x20-\x7E\n]/g, '')
    .trim();
};

// ---------------- TRUNCATE LARGE PDFs ----------------

const truncateText = (text, maxChars = 8000) => {
  if (!text) return '';

  if (text.length <= maxChars) return text;

  return text.substring(0, maxChars);
};

// ---------------- FREE LOCAL SUMMARY ----------------

export const generateSummary = async (text, subject) => {
  try {
    const cleanedText = cleanExtractedText(text);

    const tokenizer = new natural.SentenceTokenizer();

    const sentences = tokenizer.tokenize(cleanedText);

    // Remove very short/garbage sentences
    const filteredSentences = sentences.filter(
      (sentence) =>
        sentence.length > 40 &&
        !sentence.toLowerCase().includes('tapscanner')
    );

    // Extract genuine topics locally using term frequency
    const frequency = analyzeTopicFrequency(cleanedText);
    const topTopics = frequency.slice(0, 5).map(f => f.term);
    const freqMap = Object.fromEntries(frequency.map(f => [f.term, f.count]));

    // Score sentences to summarize the whole document context
    const scoredSentences = filteredSentences.map((sentence, index) => {
      let score = 0;
      const words = sentence.toLowerCase().split(/\W+/);
      words.forEach(word => {
        if (freqMap[word]) score += freqMap[word];
      });
      return { sentence, index, score: score / (words.length || 1) };
    });

    // Select the best sentences from across the whole text and maintain their order
    const sortedByScore = [...scoredSentences].sort((a, b) => b.score - a.score);

    const importantSentences = sortedByScore
      .slice(0, 7)
      .sort((a, b) => a.index - b.index)
      .map(s => s.sentence);

    // Group sentences into paragraphs for better readability
    const paragraphs = [];
    for (let i = 0; i < importantSentences.length; i += 3) {
      paragraphs.push(importantSentences.slice(i, i + 3).join(' '));
    }
    let summary = paragraphs.join('\n\n');

    // Bold the important keywords automatically
    topTopics.forEach(topic => {
      const regex = new RegExp(`\\b${topic}\\b`, 'gi');
      summary = summary.replace(regex, `**$&**`);
    });

    const importantTopicsList = topTopics.length > 0
      ? topTopics.map(topic => `- Core concepts and definitions of **${topic}**`).join('\n')
      : `- Core concepts of ${subject}`;

    // Use the next set of highly relevant sentences for revision points
    const remainingScored = sortedByScore.slice(7);

    const revisionPoints = remainingScored
      .filter(s => topTopics.some(topic => s.sentence.toLowerCase().includes(topic)))
      .slice(0, 4)
      .map(s => `- ${s.sentence.replace(/\s+/g, ' ').trim()}`);

    // Fallback if no specific matches found
    if (revisionPoints.length === 0) {
      remainingScored.slice(0, 4).forEach(s => revisionPoints.push(`- ${s.sentence.trim()}`));
    }

    return `
## **Chapter Summary**

${summary}

### **Important Topics**
${importantTopicsList}

### **Quick Revision Points**
${revisionPoints.join('\n')}
`;
  } catch (error) {
    console.error('Local Summary Error:', error.message);

    return `
## **Chapter Summary**

Unable to generate summary right now.
`;
  }
};

// ---------------- GEMINI CALLER ----------------

const callGemini = async (prompt, fallbackResponse) => {
  try {
    const model = getModel();

    const result = await model.generateContent(prompt);

    return result.response.text();
  } catch (error) {
    console.error('Gemini API Error:', error.message);

    return fallbackResponse;
  }
};

// ---------------- IMPORTANT QUESTIONS ----------------

export const generateImportantQuestions = async (
  text,
  subject
) => {
  const cleanedText = cleanExtractedText(text);

  const prompt = `
Generate 10 important university exam questions for ${subject}.

Study Material:
${truncateText(cleanedText)}

Requirements:
- Include short and long questions
- Focus on exam-important concepts
- Use proper numbering
- Do NOT provide generic questions. Base questions STRICTLY on the extracted terms and concepts from the study material provided.
`;

  const frequency = analyzeTopicFrequency(cleanedText);
  const topTerms = frequency.slice(0, 10).map(f => f.term);

  let fallback = '## Important Questions\n\n';
  if (topTerms.length >= 5) {
    topTerms.forEach((term, index) => {
      const templates = [
        `Explain the core concept and significance of **${term}**.`,
        `Discuss the various applications and use cases of **${term}**.`,
        `What is **${term}**? Describe its advantages and limitations.`,
        `Write a detailed note on the working principles of **${term}**.`,
        `How does **${term}** relate to the broader context of ${subject}?`
      ];
      fallback += `${index + 1}. ${templates[index % templates.length]}\n`;
    });
  } else {
    fallback += `1. Explain the core concepts of ${subject}.\n2. Discuss important applications.\n3. Explain major algorithms or techniques.\n4. What are the advantages and limitations?\n5. Discuss important exam topics.\n6. Explain the working process.\n7. Compare important concepts.\n8. Write short notes on major topics.\n9. Explain real-world applications.\n10. Discuss repeated PYQ concepts.\n`;
  }

  return callGemini(prompt, fallback);
};

// ---------------- VIVA QUESTIONS ----------------

export const generateVivaQuestions = async (
  text,
  subject
) => {
  const cleanedText = cleanExtractedText(text);

  const prompt = `
Generate 10 viva questions for ${subject}.

Study Material:
${truncateText(cleanedText)}

Requirements:
- Include conceptual questions
- Include application-based questions
- Cover important definitions
- STRICTLY use specific terms and concepts mentioned in the text, avoid generic questions.
`;

  const frequency = analyzeTopicFrequency(cleanedText);
  const topTerms = frequency.slice(0, 10).map(f => f.term);

  let fallback = '## Viva Questions\n\n';
  if (topTerms.length >= 5) {
    topTerms.forEach((term, index) => {
      const templates = [
        `Define **${term}**.`,
        `What is the primary function of **${term}**?`,
        `Give a real-world example of **${term}**.`,
        `What are the key characteristics of **${term}**?`,
        `Why is **${term}** important in ${subject}?`
      ];
      fallback += `${index + 1}. ${templates[index % templates.length]}\n`;
    });
  } else {
    fallback += `1. What is ${subject}?\n2. Why is it important?\n3. Explain its applications.\n4. What are its limitations?\n5. Explain with an example.\n6. Differentiate important concepts.\n7. Explain the working principle.\n8. Which topics are important for exams?\n9. Explain practical applications.\n10. What are the advantages?\n`;
  }

  return callGemini(prompt, fallback);
};

// ---------------- PYQ ANALYSIS ----------------

export const generatePYQAnalysis = async (
  text,
  subject
) => {
  try {
    const cleanedText = cleanExtractedText(text);
    const frequency = analyzeTopicFrequency(cleanedText);

    const topicsList = frequency.slice(0, 10).map(f => `- **${f.term}** (${f.count} mentions)`).join('\n');

    return `
## PYQ Trend Analysis

### Frequently Repeated Topics
${topicsList || '- No recurring topics detected'}

### Study Recommendations
- Practice problems related to the high-frequency topics above
- Analyze previous year papers to understand question patterns for these terms
- Revise core concepts and definitions of the most mentioned terms
`;
  } catch (error) {
    console.error('Local PYQ Error:', error.message);
    return `
## PYQ Analysis

Unable to generate PYQ analysis right now.
`;
  }
};
