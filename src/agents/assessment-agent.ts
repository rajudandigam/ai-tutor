import { step } from 'agent-inspect';
import { LLMClient } from '../adapters/llm-client';
import { StudentProfile, AssessmentResult } from '../types/student';

export class AssessmentAgent {
  constructor(private llm: LLMClient) {}

  async assessStudent(profile: StudentProfile): Promise<AssessmentResult> {
    return await step('assess-student-level', async () => {
      return await step.llm('evaluate-knowledge', async () => {
        const result = await this.llm.chat({
          model: 'gpt-4',
          purpose: 'evaluate-knowledge',
          temperature: 0.3,
          messages: [
            {
              role: 'system',
              content: `You are an expert educator assessing student knowledge level.
Analyze the student's grade, completed topics, and current question to determine:
1. Their approximate knowledge level
2. What prerequisite knowledge they have
3. What knowledge gaps exist

Respond with JSON:
{
 "level": "grade-k-2" | "grade-3-5" | "grade-6-8" | "grade-9-12" | "college",
 "demonstratedKnowledge": string[],
 "knowledgeGaps": string[],
 "reasoning": string
}`,
            },
            {
              role: 'user',
              content: `Student Profile:
- Grade: ${profile.grade}
- Completed Topics: ${profile.completedTopics.join(', ') || 'None'}
- Current Question: "${profile.currentQuestion || 'Not specified'}"

Assess their knowledge level:`,
            },
          ],
        });

        const parsed = JSON.parse(result);
        return {
          level: parsed.level || 'grade-k-2',
          demonstratedKnowledge: parsed.demonstratedKnowledge || [],
          knowledgeGaps: parsed.knowledgeGaps || [],
          reasoning: parsed.reasoning || '',
        };
      });
    });
  }
}
