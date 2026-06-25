import { describe, it, expect } from 'vitest';
import { StudentProfileSchema, AssessmentResultSchema } from '../../src/types/student';
import { LessonPlanSchema, LessonStepSchema } from '../../src/types/lesson';

describe('StudentProfileSchema', () => {
  it('validates a complete student profile', () => {
    const profile = StudentProfileSchema.parse({
      id: 'student-001',
      name: 'Alex',
      grade: 7,
      completedTopics: ['addition', 'subtraction'],
      currentQuestion: "I don't understand fractions",
      learningStyle: 'visual',
    });

    expect(profile.grade).toBe(7);
    expect(profile.name).toBe('Alex');
  });

  it('rejects invalid grade', () => {
    expect(() =>
      StudentProfileSchema.parse({
        id: 's1',
        name: 'Test',
        grade: 13,
        completedTopics: [],
      })
    ).toThrow();
  });
});

describe('AssessmentResultSchema', () => {
  it('validates assessment result', () => {
    const result = AssessmentResultSchema.parse({
      level: 'grade-6-8',
      demonstratedKnowledge: ['addition'],
      knowledgeGaps: ['fractions'],
      reasoning: 'Student needs fraction basics.',
    });

    expect(result.level).toBe('grade-6-8');
  });
});

describe('LessonPlanSchema', () => {
  it('validates lesson plan with steps', () => {
    const step = LessonStepSchema.parse({
      stepNumber: 1,
      topic: 'fractions',
      description: 'Learn basic fractions',
      estimatedMinutes: 15,
    });

    const plan = LessonPlanSchema.parse({
      targetTopic: 'fractions',
      studentGrade: 7,
      steps: [step],
      totalEstimatedMinutes: 15,
      missingPrerequisites: [],
    });

    expect(plan.steps).toHaveLength(1);
    expect(plan.targetTopic).toBe('fractions');
  });
});
