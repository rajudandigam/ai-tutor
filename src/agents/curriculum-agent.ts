import { step } from 'agent-inspect';
import { LLMClient } from '../adapters/llm-client';
import { StudentProfile, AssessmentResult } from '../types/student';
import { LessonPlan } from '../types/lesson';

export class CurriculumAgent {
  private knowledgeGraph: Record<string, string[]> = {
    fractions: [],
    decimals: ['fractions'],
    percentages: ['fractions', 'decimals'],
    ratios: ['fractions'],
    'algebra-basics': ['fractions', 'decimals', 'ratios'],
    equations: ['algebra-basics'],
    'geometry-basics': [],
    'area-perimeter': ['geometry-basics'],
  };

  constructor(private llm: LLMClient) {}

  async planLesson(
    targetTopic: string,
    student: StudentProfile,
    assessment: AssessmentResult
  ): Promise<LessonPlan> {
    return await step('plan-lesson-sequence', async () => {
      const missingPrereqs = await step('check-prerequisites', async () => {
        const prerequisites = this.knowledgeGraph[targetTopic] || [];
        const missing: string[] = [];

        for (const prereq of prerequisites) {
          const hasPrereq = await step(`verify-${prereq}`, async () => {
            return (
              student.completedTopics.includes(prereq) ||
              assessment.demonstratedKnowledge.includes(prereq)
            );
          });

          if (!hasPrereq) {
            missing.push(prereq);
          }
        }

        return missing;
      });

      const plan = await step.llm('create-lesson-plan', async () => {
        const result = await this.llm.chat({
          model: 'gpt-4',
          purpose: 'create-lesson-plan',
          messages: [
            {
              role: 'system',
              content: `You are an experienced educator creating lesson plans. Requirements:
1. Address ALL missing prerequisites before teaching target topic
2. Use age-appropriate language and examples for grade ${student.grade}
3. Build concepts incrementally (start simple, add complexity)
4. Each step should be achievable for this grade level
5. Use concrete examples and visual analogies

Respond with JSON:
{
 "steps": [
   {
     "stepNumber": number,
     "topic": string,
     "description": string,
     "estimatedMinutes": number,
     "prerequisites": string[]
   }
 ],
 "totalEstimatedMinutes": number
}`,
            },
            {
              role: 'user',
              content: `Student Context:
- Grade: ${student.grade}
- Current Level: ${assessment.level}
- Completed Topics: ${student.completedTopics.join(', ') || 'None'}
- Missing Prerequisites: ${missingPrereqs.join(', ') || 'None'}

Target Topic: ${targetTopic}

Create a step-by-step lesson plan:`,
            },
          ],
        });

        return JSON.parse(result);
      });

      return {
        targetTopic,
        studentGrade: student.grade,
        steps: plan.steps,
        totalEstimatedMinutes: plan.totalEstimatedMinutes,
        missingPrerequisites: missingPrereqs,
      };
    });
  }
}
