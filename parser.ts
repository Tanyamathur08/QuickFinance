import { FinancialData, RecurringItem, Goal } from './types';

// Alias for semantic clarity as requested
export type ParsedWorkflow = FinancialData;

/**
 * Parses natural language financial text into a structured workflow using regex and heuristics.
 * Optimized for Indian currency notation (₹, Lakhs, k shorthand).
 * 
 * @param text The user's input string describing their finances.
 * @returns ParsedWorkflow (FinancialData) object.
 */
export function parseFinancialText(text: string): ParsedWorkflow {
  const normalizedText = text.toLowerCase();
  
  // --- 1. Extract Income ---
  let income = 0;
  // Matches: "salary 50000", "salary of 50k", "earn 50000", "income is 1.2L"
  const incomeRegex = /(?:salary|income|earn|get)\s*(?:of|is)?\s*(?:rs\.?|₹|inr)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(k|l|lakhs?)?/i;
  const incomeMatch = normalizedText.match(incomeRegex);
  if (incomeMatch) {
    income = parseAmount(incomeMatch[1], incomeMatch[2]);
  }

  // --- 2. Extract Payday ---
  let payday: string | number = "1";
  // Matches: "on 5th", "on the 5th", "by 5th" near income context or globally
  const dateRegex = /(?:salary|income|pay).*?(?:on|by)\s*(?:the)?\s*(\d+)(?:st|nd|rd|th)?/i;
  const globalDateRegex = /(?:on|by)\s*(?:the)?\s*(\d+)(?:st|nd|rd|th)?/i;
  
  const paydayMatch = normalizedText.match(dateRegex) || normalizedText.match(globalDateRegex);
  if (paydayMatch) {
    const day = parseInt(paydayMatch[1]);
    payday = isNaN(day) ? 1 : Math.min(Math.max(day, 1), 31); // Clamp to 1-31
  }

  // --- 3. Extract Recurring Items ---
  const recurring: RecurringItem[] = [];
  
  // Split text into clauses by punctuation or newlines
  const clauses = text.split(/[.,;\n]/).filter(c => c.trim().length > 0);

  for (const clause of clauses) {
    const lowerClause = clause.toLowerCase();
    
    // Skip if it looks like the main income statement
    if ((lowerClause.includes('salary') || lowerClause.includes('earn')) && 
        (lowerClause.includes(income.toString()) || (income > 0 && incomeMatch && lowerClause.includes(incomeMatch[1])))) {
      continue;
    }

    // Identify Type
    let type: RecurringItem['type'] | undefined;
    if (/(?:emi|loan|debt|repayment|car|home)/.test(lowerClause)) type = 'emi';
    else if (/(?:sip|invest|mutual fund|stock|rd|equity|crypto)/.test(lowerClause)) type = 'invest';
    else if (/(?:rent|bill|electricity|water|wifi|broadband|gas|maintenance|mobile)/.test(lowerClause)) type = 'bill';
    else if (/(?:netflix|prime|hotstar|spotify|subscription|sub)/.test(lowerClause)) type = 'subscription';

    if (type) {
      // Extract Amount
      const amtRegex = /(?:rs\.?|₹|inr)\.?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(k|l|lakhs?)?|(\d+(?:,\d+)*(?:\.\d+)?)\s*(k|l|lakhs?)?\s*(?:rs\.?|₹|inr|only)/i;
      const fallbackAmtRegex = /(\d+(?:,\d+)*(?:\.\d+)?)\s*(k|l|lakhs?)?/; 

      let match = clause.match(amtRegex);
      if (!match && type) match = clause.match(fallbackAmtRegex);

      if (match) {
        const numStr = match[1] || match[3] || match[1]; 
        const multiplier = match[2] || match[4] || match[2];
        
        if (numStr) {
          const amount = parseAmount(numStr, multiplier);

          const itemDateRegex = /(?:on|by)\s*(?:the)?\s*(\d+)(?:st|nd|rd|th)?/;
          const dateMatch = lowerClause.match(itemDateRegex);
          const date = dateMatch ? parseInt(dateMatch[1]) : 1;

          let name = clause
            .replace(amtRegex, '')
            .replace(fallbackAmtRegex, '')
            .replace(itemDateRegex, '')
            .replace(/(?:rs\.?|₹|inr)/gi, '')
            .trim();
            
          name = name.replace(/\b(?:is|on|by|the|my|pay|paid|cost|costs|of|monthly|every)\b/gi, ' ').trim();
          name = name.replace(/[.,]/g, '').trim();
          
          if (name.length > 0) name = name.charAt(0).toUpperCase() + name.slice(1);
          
          if (name.length < 2) {
             if (type === 'emi') name = "Loan EMI";
             else if (type === 'invest') name = "Investment";
             else if (type === 'bill') name = "Utility Bill";
             else name = "Subscription";
          }

          recurring.push({ 
            name, 
            amount, 
            date: Math.min(Math.max(date, 1), 31), 
            type 
          });
        }
      }
    }
  }

  // --- 4. Extract Goals ---
  const goals: Goal[] = [];
  
  // Pattern: "Buy car for 5 lakhs in 12 months" or "Emergency fund 3 months"
  // Split clauses again or use the full text? Text is better for goals which might span.
  const goalSentences = text.split(/[.;]/); // Split loosely

  for (const s of goalSentences) {
      const lower = s.toLowerCase();
      // Check for goal keywords
      if (lower.includes('buy') || lower.includes('save') || lower.includes('fund') || lower.includes('goal')) {
          let name = "";
          let months: number | undefined;
          let targetAmount: number | undefined;

          // Extract Duration
          const durationMatch = lower.match(/(\d+)\s*(?:month|year)/);
          if (durationMatch) {
              const val = parseInt(durationMatch[1]);
              months = lower.includes('year') ? val * 12 : val;
          }

          // Extract Amount (Target)
          // Look for amounts that are NOT the duration
          // e.g. "5 lakhs"
          const amountMatch = lower.match(/(?:rs\.?|₹|inr|for|worth)\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(k|l|lakhs?|cr|crores?)?/i);
          if (amountMatch) {
              targetAmount = parseAmount(amountMatch[1], amountMatch[2]);
          }

          // Extract Name - fallback
          if (lower.includes('emergency fund')) name = "Emergency Fund";
          else if (lower.includes('car')) name = "Buy Car";
          else if (lower.includes('house') || lower.includes('home')) name = "Buy House";
          else if (lower.includes('vacation') || lower.includes('trip')) name = "Vacation";
          else if (lower.includes('wedding') || lower.includes('marriage')) name = "Wedding";
          else name = "Financial Goal"; // Generic if specific not found but structure exists

          // Only add if we found at least a name and a number (months or amount)
          if ((name !== "Financial Goal" || targetAmount || months) && !goals.some(g => g.name === name)) {
               goals.push({ name, months, targetAmount });
          }
      }
  }
  
  // Specific catch for simple percentage savings "save 10%"
  const savePctRegex = /save\s*(\d+)%/i;
  const savePctMatch = normalizedText.match(savePctRegex);
  if (savePctMatch) {
    goals.push({ name: `Save ${savePctMatch[1]}% of Income` });
  }

  // --- 5. Determine Preferences ---
  const isConservative = /fd|fixed deposit|safe|guaranteed|bank/.test(normalizedText);
  const isGrowth = /stock|equity|crypto|high return|risk/.test(normalizedText);
  
  let risk: 'conservative' | 'balanced' | 'growth' = 'balanced';
  if (isConservative && !isGrowth) risk = 'conservative';
  if (isGrowth && !isConservative) risk = 'growth';
  
  return {
    income,
    payday,
    recurring,
    goals,
    preferences: { risk },
    customReminders: []
  };
}

function parseAmount(numStr: string, multiplier?: string): number {
  if (!numStr) return 0;
  let val = parseFloat(numStr.replace(/,/g, ''));
  
  if (multiplier) {
    const m = multiplier.toLowerCase();
    if (m.startsWith('k')) val *= 1000;
    else if (m.startsWith('l')) val *= 100000;
    else if (m.startsWith('c')) val *= 10000000;
  }
  return Math.round(val);
}