import { GoogleGenAI } from "@google/genai";
import type { Article, QuizQuestion } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Increased cache duration to 23 hours to manage the strict daily API grounding quota.
const CACHE_DURATION_MS = 23 * 60 * 60 * 1000; // 23 hours

// A utility to safely parse JSON from the model's response
function extractJson(text: string): any | null {
  const match = text.match(/```json([\s\S]*?)```/);
  if (match && match[1]) {
    try {
      return JSON.parse(match[1]);
    } catch (e) {
      console.error("Failed to parse JSON from model response:", e);
      return null;
    }
  }
  try {
      return JSON.parse(text);
  } catch(e) {
      console.error("Failed to parse plain text JSON from model response:", e)
  }
  return null;
}

export const fetchNewsForCategory = async (categoryOrQuery: string, count: number): Promise<Article[]> => {
    const cacheKey = `news-cache-${categoryOrQuery.replace(/\s+/g, '-')}-${count}`;
    try {
        const cachedItem = localStorage.getItem(cacheKey);
        if (cachedItem) {
            const { data, timestamp } = JSON.parse(cachedItem);
            if (Date.now() - timestamp < CACHE_DURATION_MS) {
                console.log(`Returning cached news for "${categoryOrQuery}"`);
                return data;
            }
        }
    } catch (e) {
        console.error("Error reading from cache:", e);
    }

    const prompt = `
        You are a financial and tech news journalist for "The Economic Journal".
        Your writing style is objective, clear, and insightful, similar to The Wall Street Journal or Bloomberg.
        
        Task: Generate a list of ${count} unique, recent, and relevant news articles about "${categoryOrQuery}". Base the articles on your existing knowledge of recent and significant events.
        
        Instructions:
        1. For each article, provide:
           - title: A compelling, SEO-friendly headline.
           - subheading: A brief, engaging subheading that expands on the headline.
           - summary: A concise summary of the article, about 2-3 sentences long.
           - summaryPoints: An array of 3-4 key takeaways from the article.
           - body: The full content of the article, written in a journalistic style. Use markdown for formatting (e.g., "## Section Title").
           - category: The primary category. Must be one of: Crypto, Finance, Technology, Global.
        2. Format your entire response as a single JSON object within a markdown code block (e.g., \`\`\`json ... \`\`\`).
        3. The JSON object must have a single key "articles" which is an array of the article objects.
        4. Do not include a "sources" field.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            // config: {
            //     tools: [{ googleSearch: {} }], // Removed to avoid search_grounding_request quota issues.
            // }
        });
        
        const jsonText = response.text;
        const result = extractJson(jsonText);

        if (!result || !result.articles || !Array.isArray(result.articles)) {
            console.error("Gemini API returned an unexpected format:", jsonText);
            return [];
        }
        
        const articles: Article[] = result.articles.map((articleData: Omit<Article, 'id' | 'sources'>) => ({
            ...articleData,
            id: `${articleData.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').slice(0, 50)}-${Math.random().toString(36).substring(2, 7)}`,
            sources: [] // Sources are no longer provided by the model
        }));
        
        try {
            const cacheItem = { data: articles, timestamp: Date.now() };
            localStorage.setItem(cacheKey, JSON.stringify(cacheItem));
        } catch(e) {
            console.error("Error saving to cache:", e);
        }

        return articles;

    } catch (e) {
        console.error(`Error fetching news from Gemini for "${categoryOrQuery}":`, e);
        throw e;
    }
};


export const generateQuizForArticle = async (article: Article): Promise<QuizQuestion[]> => {
    const cacheKey = `quiz-cache-${article.id}`;
    try {
        const cachedItem = localStorage.getItem(cacheKey);
        if (cachedItem) {
            const { data, timestamp } = JSON.parse(cachedItem);
            if (Date.now() - timestamp < CACHE_DURATION_MS) {
                console.log(`Returning cached quiz for "${article.title}"`);
                return data;
            }
        }
    } catch(e) {
        console.error("Error reading quiz from cache:", e);
    }

    const prompt = `
        Based on the following article, create a short, engaging quiz with 3 multiple-choice questions to test the reader's comprehension.
        For each question, provide 4 options, indicate the correct answer, and a brief explanation for why it's correct.
        
        Article Title: ${article.title}
        Article Body:
        ---
        ${article.body}
        ---

        Format your entire response as a single JSON object within a markdown code block (e.g., \`\`\`json ... \`\`\`).
        The JSON object must have a single key "questions" which is an array of question objects.

        Example JSON structure for a single question:
        {
            "question": "What is the main topic of the article?",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "Option B",
            "explanation": "This is the correct answer because..."
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const jsonText = response.text;
        const result = extractJson(jsonText);

        if (!result || !result.questions || !Array.isArray(result.questions)) {
            console.error("Gemini API returned an unexpected format for quiz:", jsonText);
            return [];
        }

        const questions: QuizQuestion[] = result.questions;
        
        try {
            const cacheItem = { data: questions, timestamp: Date.now() };
            localStorage.setItem(cacheKey, JSON.stringify(cacheItem));
        } catch(e) {
            console.error("Error saving quiz to cache:", e);
        }

        return questions;
    } catch (e) {
        console.error(`Error generating quiz for article "${article.title}":`, e);
        throw e;
    }
};