import { Quote } from "../types";

const API_KEY = 'pDuSp2WXphuRjEraRnGR5kec3CEARgQnV3hZLJXM';

export const fetchDailyQuote = async (): Promise<Quote[]> => {  // Now returns Quote[]
  try {
    const requests = Array.from({ length: 10 }).map(() =>
      fetch('https://api.api-ninjas.com/v1/quotes', {
        headers: { 'X-Api-Key': API_KEY },
      }).then((res) => res.json())
    );

    const results = await Promise.all(requests);
    
    // Extract all quotes and flatten
    const allQuotes: Quote[] = results
      .flatMap(r => r[0])  // Get first quote from each response
      .filter(Boolean);    // Remove undefined
    
    console.log("✅ Loaded", allQuotes.length, "quotes");
    return allQuotes;
  } catch (error) {
    console.error('❌ API Error:', error);
    return []; // Return empty on error
  }
};

