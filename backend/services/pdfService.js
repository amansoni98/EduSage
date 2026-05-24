import fs from 'fs';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export const extractTextFromPDF = async (filePath) => {
  try {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text?.trim() || '';
  } catch (err) {
    console.error('PDF parsing error:', err.message);
    return '';
  }
};
