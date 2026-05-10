import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface ReviewIssue {
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  category: 'bug' | 'security' | 'performance' | 'style' | 'maintainability';
  line?: number;
  title: string;
  description: string;
  suggestion: string;
  fixedCode?: string;
}

export interface ReviewReport {
  summary: string;
  overallScore: number;
  issues: ReviewIssue[];
  metrics: {
    maintainability: number;
    security: number;
    performance: number;
    readability: number;
  };
  documentation?: string;
}

export const runCodeReview = async (code: string, filename: string): Promise<ReviewReport> => {
  const prompt = `You are an expert senior software engineer performing a comprehensive AI code review.

Analyze the following code from file: ${filename}

\`\`\`
${code.slice(0, 8000)}
\`\`\`

Return a JSON object ONLY (no markdown, no explanation outside JSON) with this exact structure:
{
  "summary": "brief overall summary",
  "overallScore": 75,
  "issues": [
    {
      "severity": "critical|high|medium|low|info",
      "category": "bug|security|performance|style|maintainability",
      "line": 42,
      "title": "Issue title",
      "description": "Detailed explanation of the problem",
      "suggestion": "How to fix it",
      "fixedCode": "corrected code snippet"
    }
  ],
  "metrics": {
    "maintainability": 70,
    "security": 60,
    "performance": 80,
    "readability": 75
  },
  "documentation": "Auto-generated function/module documentation in markdown"
}

Be thorough. Check for: SQL injection, XSS, insecure auth, memory leaks, N+1 queries, missing error handling, exposed secrets, dangerous eval, type safety, code duplication, missing validation.`;

  const completion = await groq.chat.completions.create({
    model: 'llama3-70b-8192',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    max_tokens: 4096,
  });

  const content = completion.choices[0]?.message?.content || '{}';
  
  // Parse JSON from response
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Invalid AI response format');
  
  return JSON.parse(jsonMatch[0]) as ReviewReport;
};

export const chatWithCodebase = async (
  question: string,
  codeContext: string,
  history: { role: 'user' | 'assistant'; content: string }[]
): Promise<string> => {
  const messages: any[] = [
    {
      role: 'system',
      content: `You are an expert AI coding assistant that deeply understands the following codebase. 
Answer questions about architecture, functions, bugs, and improvements. Be concise but thorough.

CODEBASE CONTEXT:
\`\`\`
${codeContext.slice(0, 6000)}
\`\`\``,
    },
    ...history.map((h) => ({ role: h.role, content: h.content })),
    { role: 'user', content: question },
  ];

  const completion = await groq.chat.completions.create({
    model: 'llama3-70b-8192',
    messages,
    temperature: 0.4,
    max_tokens: 2048,
  });

  return completion.choices[0]?.message?.content || 'Unable to process your question.';
};

export const generateDocumentation = async (code: string, filename: string): Promise<string> => {
  const prompt = `Generate comprehensive markdown documentation for this code file: ${filename}

Include:
- Module/file overview
- All exported functions/classes with parameters and return types
- Usage examples
- Dependencies

Code:
\`\`\`
${code.slice(0, 8000)}
\`\`\`

Return only the markdown documentation.`;

  const completion = await groq.chat.completions.create({
    model: 'llama3-70b-8192',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
    max_tokens: 3000,
  });

  return completion.choices[0]?.message?.content || '# Documentation\n\nNo documentation generated.';
};
