import { describe, it, expect } from 'vitest';
import { CurriculumAgent } from '../../src/agents/curriculum-agent';
import { FakeLLMClient } from '../../src/adapters/create-llm-client';
import { StudentProfile, AssessmentResult } from '../../src/types/student';

describe('CurriculumAgent prerequisite checking', () => {
  const agent = new CurriculumAgent(new FakeLLMClient());

  it('detects missing prerequisites for percentages', async () => {
    const student: StudentProfile = {
      id: 's1',
      name: 'Alex',
      grade: 7,
      completedTopics: ['addition', 'subtraction'],
      currentQuestion: 'How do percentages work?',
    };

    const assessment: AssessmentResult = {
      level: 'grade-6-8',
      demonstratedKnowledge: ['addition', 'subtraction'],
      knowledgeGaps: ['fractions', 'decimals'],
      reasoning: 'Missing foundational topics.',
    };

    const plan = await agent.planLesson('percentages', student, assessment);

    expect(plan.missingPrerequisites).toContain('fractions');
    expect(plan.missingPrerequisites).toContain('decimals');
    expect(plan.steps.length).toBeGreaterThan(0);
  });

  it('skips prerequisites when student has completed them', async () => {
    const student: StudentProfile = {
      id: 's2',
      name: 'Jordan',
      grade: 9,
      completedTopics: ['fractions', 'decimals', 'algebra-basics'],
      currentQuestion: 'How do I solve equations?',
    };

    const assessment: AssessmentResult = {
      level: 'grade-9-12',
      demonstratedKnowledge: ['fractions', 'decimals', 'algebra-basics'],
      knowledgeGaps: [],
      reasoning: 'Strong foundation.',
    };

    const plan = await agent.planLesson('equations', student, assessment);

    expect(plan.missingPrerequisites).toHaveLength(0);
    expect(plan.targetTopic).toBe('equations');
  });
});
