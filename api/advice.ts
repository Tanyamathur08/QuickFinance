import type { VercelRequest, VercelResponse } from '@vercel/node';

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

  const { workflow } = request.body;

  if (!workflow) {
    return response.status(400).json({ error: 'Workflow data is required' });
  }

  try {
    if (!process.env.GEMINI_API_URL || !process.env.GEMINI_API_KEY) {
      // Mock response if keys are missing
      return response.status(200).json([
        {
          title: "Conservative Start",
          monthly_amount: 5000,
          rationale: "Builds emergency fund safety net first.",
          expected_return_range: "4-7%",
          liquidity_note: "Highly liquid (FD/Liquid Funds)",
          next_steps: ["Open RD account", "Start SIP in Liquid Fund"]
        },
        {
          title: "Balanced Growth",
          monthly_amount: 10000,
          rationale: "Mix of safety and equity for inflation beating.",
          expected_return_range: "7-12%",
          liquidity_note: "Moderate (3-5 years lock-in)",
          next_steps: ["Nifty 50 Index Fund SIP", "Gold ETF"]
        },
        {
          title: "Aggressive Wealth",
          monthly_amount: 15000,
          rationale: "High equity exposure for long-term compounding.",
          expected_return_range: "10-15%",
          liquidity_note: "Low (5+ years horizon)",
          next_steps: ["Mid-cap Fund SIP", "Direct Equity"]
        }
      ]);
    }

    const aiResponse = await fetch(process.env.GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gemini-3-pro-preview",
        messages: [
          {
            role: "system",
            content: `You are a financial advisor (educational). Given a JSON workflow, output three plans as JSON:
            [{
              "title": string, 
              "monthly_amount": number, 
              "rationale": string, 
              "expected_return_range": string, 
              "liquidity_note": string, 
              "next_steps": string[]
            }]
            Write short rationales with expected return bands (conservative: 4–7%, balanced: 7–12%, growth: 10–15%).
            Calculate available surplus (Income - Expenses) to suggest realistic monthly amounts.`
          },
          {
            role: "user",
            content: JSON.stringify(workflow)
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!aiResponse.ok) {
      throw new Error(`AI API Error: ${aiResponse.statusText}`);
    }

    const data = await aiResponse.json();
    const content = data.choices?.[0]?.message?.content || data.content || JSON.stringify(data);
    
    // Ensure we parse the JSON content correctly
    let advice;
    try {
        advice = JSON.parse(content);
        // If the LLM wraps it in a key like { "plans": [...] }, unwrap it
        if (advice.plans && Array.isArray(advice.plans)) {
            advice = advice.plans;
        } else if (!Array.isArray(advice)) {
            // If it returns a single object, wrap it or look for array values
            advice = Object.values(advice).find(v => Array.isArray(v)) || [advice];
        }
    } catch (e) {
        throw new Error("Failed to parse AI response");
    }

    return response.status(200).json(advice);

  } catch (error) {
    console.error("Advice Handler Error:", error);
    return response.status(500).json({ error: 'Failed to generate advice' });
  }
}
