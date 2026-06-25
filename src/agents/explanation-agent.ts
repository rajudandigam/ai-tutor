import { step } from 'agent-inspect';
import { LLMClient } from '../adapters/llm-client';
import { StudentProfile } from '../types/student';
import { LessonStep } from '../types/lesson';

export class ExplanationAgent {
  constructor(private llm: LLMClient) {}

  async generateExplanation(lessonStep: LessonStep, student: StudentProfile): Promise<string> {
    return await step('generate-explanation', async () => {
      return await step.llm('create-teaching-content', async () => {
        return await this.llm.chat({
          model: 'gpt-4',
          purpose: 'create-teaching-content',
          temperature: 0.7,
          messages: [
            {
              role: 'system',
              content: `You are a ${this.getGradeName(student.grade)} grade math teacher.

Teaching style:
- Use age-appropriate language and examples
- Explain concepts clearly with concrete examples
- Use analogies students can relate to (pizza, candy, sports, video games)
- Build from simple to complex
- Check understanding frequently
- Be encouraging and patient

Avoid:
- Technical jargon
- Abstract concepts without concrete examples
- Assuming prior knowledge not explicitly listed
- Moving too fast`,
            },
            {
              role: 'user',
              content: `Lesson Step: ${lessonStep.topic}
Description: ${lessonStep.description}
Student Grade: ${student.grade}
Student Name: ${student.name}

Create a clear, engaging explanation with examples:`,
            },
          ],
        });
      });
    });
  }

  async generateComprehensionCheck(
    lessonStep: LessonStep,
    explanation: string,
    student: StudentProfile
  ): Promise<string> {
    return await step('generate-comprehension-check', async () => {
      return await step.llm('create-check-question', async () => {
        return await this.llm.chat({
          model: 'gpt-4',
          purpose: 'create-check-question',
          messages: [
            {
              role: 'system',
              content: `Create a simple comprehension question to verify the student understood the explanation.
The question should:
- Be appropriate for grade ${student.grade}
- Be answerable based on what was just taught
- Not be too easy (should verify understanding, not just recall)
- Not be too hard (should be within reach)`,
            },
            {
              role: 'user',
              content: `Just taught: ${lessonStep.topic}
Explanation: ${explanation}

Create a comprehension check question:`,
            },
          ],
        });
      });
    });
  }

  private getGradeName(grade: number): string {
    if (grade <= 2) return 'early elementary';
    if (grade <= 5) return 'elementary';
    if (grade <= 8) return 'middle school';
    return 'high school';
  }
}
