import { describe, it, expect, beforeEach } from 'vitest';
import { conductTutoringSession, createAgents } from '../../src/tutoring-session';
import { StudentProfile } from '../../src/types/student';

describe('E2E tutoring scenarios', () => {
  beforeEach(() => {
    process.env.MOCK_TOOLS = 'true';
  });

  it('Scenario 1: student struggles with fractions — teaches basics first', async () => {
    const student: StudentProfile = {
      id: 'student-001',
      name: 'Alex',
      grade: 7,
      completedTopics: ['addition', 'subtraction', 'multiplication'],
      currentQuestion: "I don't understand how to add fractions",
    };

    const result = await conductTutoringSession(
      student,
      'fractions',
      `e2e-fractions-${Date.now()}`,
      createAgents(),
      { silent: true }
    );

    expect(result.assessment.knowledgeGaps.some((g) => g.includes('fraction'))).toBe(true);
    expect(result.lessonPlan.steps[0].topic).toMatch(/fraction/i);
    expect(result.firstLesson.explanation.toLowerCase()).toMatch(/fraction|pizza|candy/);
  });

  it('Scenario 2: advanced student skips prerequisites', async () => {
    const student: StudentProfile = {
      id: 'student-002',
      name: 'Jordan',
      grade: 9,
      completedTopics: ['fractions', 'decimals', 'algebra-basics', 'equations'],
      currentQuestion: 'How do I solve quadratic equations?',
    };

    const result = await conductTutoringSession(
      student,
      'equations',
      `e2e-advanced-${Date.now()}`,
      createAgents(),
      { silent: true }
    );

    expect(result.assessment.level).toBe('grade-9-12');
    expect(result.lessonPlan.missingPrerequisites).toHaveLength(0);
  });

  it('Scenario 3: grade 7 beginner gets age-appropriate fractions lesson', async () => {
    const student: StudentProfile = {
      id: 'student-003',
      name: 'Sam',
      grade: 7,
      completedTopics: [],
      currentQuestion: 'What are fractions?',
    };

    const result = await conductTutoringSession(
      student,
      'fractions',
      `e2e-beginner-${Date.now()}`,
      createAgents(),
      { silent: true }
    );

    expect(result.assessment.level).toBe('grade-6-8');
    expect(result.firstLesson.explanation.toLowerCase()).not.toMatch(/derivative|calculus|limit/);
    expect(result.firstLesson.explanation.toLowerCase()).toMatch(/fraction|pizza|candy/);
  });
});
