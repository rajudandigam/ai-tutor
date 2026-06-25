import OpenAI from 'openai';
import { ChatMessage, LLMClient } from './llm-client';

export class RealLLMClient implements LLMClient {
  constructor(private openai: OpenAI) {}

  async chat(params: {
    model: string;
    messages: ChatMessage[];
    temperature?: number;
    purpose: string;
  }): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: params.model,
      messages: params.messages,
      temperature: params.temperature,
    });
    return response.choices[0]?.message?.content || '';
  }
}

const RESPONSES: Record<string, (messages: ChatMessage[]) => string> = {
  'evaluate-knowledge': (messages) => {
    const userContent = messages.find((m) => m.role === 'user')?.content || '';
    const gradeMatch = userContent.match(/Grade:\s*(\d+)/);
    const grade = gradeMatch ? parseInt(gradeMatch[1], 10) : 7;
    const question = userContent.match(/Current Question:\s*"([^"]+)"/)?.[1] || '';

    if (grade <= 2) {
      return JSON.stringify({
        level: 'grade-k-2',
        demonstratedKnowledge: [],
        knowledgeGaps: ['basic-counting', 'number-sense'],
        reasoning: 'Early elementary student with foundational gaps.',
      });
    }

    if (grade <= 5) {
      return JSON.stringify({
        level: 'grade-3-5',
        demonstratedKnowledge: ['addition', 'subtraction'],
        knowledgeGaps: question.toLowerCase().includes('fraction') ? ['fractions'] : ['multiplication'],
        reasoning: 'Elementary student with basic arithmetic but gaps in advanced topics.',
      });
    }

    if (grade <= 8) {
      const hasFractions = userContent.includes('fractions') && !question.toLowerCase().includes("don't understand");
      return JSON.stringify({
        level: 'grade-6-8',
        demonstratedKnowledge: hasFractions ? ['addition', 'subtraction', 'multiplication', 'division'] : [],
        knowledgeGaps: question.toLowerCase().includes('fraction') ? ['fractions', 'fraction-addition'] : ['fractions'],
        reasoning: 'Middle school student struggling with fraction concepts.',
      });
    }

    if (grade <= 12) {
      return JSON.stringify({
        level: 'grade-9-12',
        demonstratedKnowledge: ['fractions', 'decimals', 'algebra-basics', 'equations'],
        knowledgeGaps: question.toLowerCase().includes('quadratic') ? [] : ['quadratic-equations'],
        reasoning: 'High school student with strong algebra foundation.',
      });
    }

    return JSON.stringify({
      level: 'college',
      demonstratedKnowledge: ['calculus', 'linear-algebra'],
      knowledgeGaps: [],
      reasoning: 'Advanced student.',
    });
  },

  'create-lesson-plan': (messages) => {
    const userContent = messages.find((m) => m.role === 'user')?.content || '';
    const targetMatch = userContent.match(/Target Topic:\s*(\S+)/);
    const targetTopic = targetMatch?.[1] || 'fractions';
    const missingMatch = userContent.match(/Missing Prerequisites:\s*(.+)/);
    const missingPrereqs = missingMatch?.[1]?.trim() === 'None'
      ? []
      : (missingMatch?.[1]?.split(',').map((s) => s.trim()).filter(Boolean) || []);

    const steps = [];
    let stepNumber = 1;
    let totalMinutes = 0;

    for (const prereq of missingPrereqs) {
      steps.push({
        stepNumber: stepNumber++,
        topic: prereq,
        description: `Learn the fundamentals of ${prereq} with concrete examples.`,
        estimatedMinutes: 15,
        prerequisites: [],
      });
      totalMinutes += 15;
    }

    steps.push({
      stepNumber: stepNumber,
      topic: targetTopic,
      description: `Master ${targetTopic} with age-appropriate examples and practice.`,
      estimatedMinutes: 20,
      prerequisites: missingPrereqs,
    });
    totalMinutes += 20;

    return JSON.stringify({ steps, totalEstimatedMinutes: totalMinutes });
  },

  'create-teaching-content': (messages) => {
    const userContent = messages.find((m) => m.role === 'user')?.content || '';
    const topicMatch = userContent.match(/Lesson Step:\s*(.+)/);
    const topic = topicMatch?.[1]?.trim() || 'fractions';
    const gradeMatch = userContent.match(/Student Grade:\s*(\d+)/);
    const grade = gradeMatch ? parseInt(gradeMatch[1], 10) : 7;
    const nameMatch = userContent.match(/Student Name:\s*(.+)/);
    const name = nameMatch?.[1]?.trim() || 'Student';

    if (grade <= 5) {
      return `Hi ${name}! Let's learn about ${topic} using pizza slices. Imagine you have a pizza cut into 4 equal pieces. If you eat 1 piece, you've eaten 1/4 of the pizza. Each slice is a "fraction" — a part of a whole!`;
    }

    if (grade <= 8) {
      return `Hey ${name}! Let's break down ${topic}. Think of it like sharing a bag of candy with friends — if you have 8 pieces and give away 3, you've given away 3/8 of the bag. A fraction has two parts: the top (numerator) tells you how many parts you have, and the bottom (denominator) tells you how many equal parts make the whole.`;
    }

    return `${name}, let's explore ${topic}. We'll start with the definition and work through examples step by step, connecting to real-world applications you might encounter in science and everyday life.`;
  },

  'create-check-question': (messages) => {
    const userContent = messages.find((m) => m.role === 'user')?.content || '';
    const topicMatch = userContent.match(/Just taught:\s*(.+)/);
    const topic = topicMatch?.[1]?.trim() || 'fractions';

    return `Quick check: If you have a pizza cut into 8 slices and you eat 3, what fraction of the pizza did you eat? (This tests your understanding of ${topic}.)`;
  },
};

export class FakeLLMClient implements LLMClient {
  async chat(params: {
    model: string;
    messages: ChatMessage[];
    temperature?: number;
    purpose: string;
  }): Promise<string> {
    const handler = RESPONSES[params.purpose];
    if (handler) {
      return handler(params.messages);
    }
    return '{}';
  }
}

export function createLLMClient(): LLMClient {
  if (process.env.MOCK_TOOLS === 'true' || !process.env.OPENAI_API_KEY) {
    return new FakeLLMClient();
  }
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return new RealLLMClient(openai);
}
