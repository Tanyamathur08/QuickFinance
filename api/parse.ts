import type { VercelRequest, VercelResponse } from '@vercel/node';
import { parseFinancialText as regexParse } from '../parser';

// Define expected structure locally to avoid relative import issues in some build configs
// or import from your types file if path aliases are set up.
interface ParsedWorkflow {
  income: number;
  payday: string | number;
  recurring: any[];
  goals: any[];
  preferences: { risk: 'conservative' | 'balanced' | 'growth' };
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  // CORS configuration
  response.setHeader('Access-Control-Allow-Credentials', "true");
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  response.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (request.method === 'OPTIONS') {
    response.status(200).end();
    return;
  }

  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  const { text } = request.body;

  if (!text) {
    return response.status(400).json({ error: 'Text input is required' });
  }

  try {
    // 1. Attempt AI Parse via Generic Endpoint
    if (process.env.GEMINI_API_URL && process.env.GEMINI_API_KEY) {
      try {
        const aiResponse = await fetch(process.env.GEMINI_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`
          },
          body: JSON.stringify({
            model: "gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content: `You are a financial parser. Return ONLY valid JSON matching this schema:
                {
                  "income": number,
                  "payday": string | number,
                  "recurring": [{ "name": string, "amount": number, "date": number, "type": "bill"|"emi"|"invest"|"subscription" }],
                  "goals": [{ "name": string, "months": number }],
                  "preferences": { "risk": "conservative"|"balanced"|"growth" }
                }
                Use Indian currency logic (Lakhs, Crores converted to numbers). Infer risk from goals if not stated.`
              },
              {
                role: "user",
                content: text
              }
            ],
            response_format: { type: "json_object" } 
          })
        });

        if (aiResponse.ok) {
          const data = await aiResponse.json();
          // Adjust based on actual API response structure (e.g. data.choices[0].message.content)
          // This assumes a direct JSON return or standard OpenAI-compatible format
          const content = data.choices?.[0]?.message?.content || data.content || JSON.stringify(data);
          const parsedData = JSON.parse(content) as ParsedWorkflow;
          
          return response.status(200).json(parsedData);
        } else {
          console.warn(`AI API returned ${aiResponse.status}, falling back to regex.`);
        }
      } catch (apiError) {
        console.error("AI API connection failed:", apiError);
        // Fall through to regex
      }
    }

    // 2. Fallback to Regex Parser
    console.log("Using Regex Fallback Parser");
    const fallbackData = regexParse(text);
    return response.status(200).json(fallbackData);

  } catch (error) {
    console.error("Parse Handler Error:", error);
    return response.status(500).json({ error: 'Internal Server Error' });
  }
}