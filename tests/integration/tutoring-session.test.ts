import { describe, it, expect, beforeEach } from 'vitest';
import * as fs from 'fs/promises';
import * as path from 'path';
import { conductTutoringSession, createAgents } from '../../src/tutoring-session';
import { StudentProfile } from '../../src/types/student';

describe('Tutoring session integration', () => {
  beforeEach(() => {
    process.env.MOCK_TOOLS = 'true';
  });

  it('runs full session for struggling fractions student', async () => {
    const student: StudentProfile = {
      id: 'student-001',
      name: 'Alex',
      grade: 7,
      completedTopics: ['addition', 'subtraction', 'multiplication'],
      currentQuestion: "I don't understand how to add fractions",
    };

    const sessionId = `test-${Date.now()}`;
    const agents = createAgents();

    const result = await conductTutoringSession(student, 'fractions', sessionId, agents, {
      silent: true,
    });

    expect(result.assessment.level).toBe('grade-6-8');
    expect(result.assessment.knowledgeGaps.length).toBeGreaterThan(0);
    expect(result.lessonPlan.steps.length).toBeGreaterThan(0);
    expect(result.firstLesson.explanation.length).toBeGreaterThan(0);
    expect(result.firstLesson.comprehensionCheck.length).toBeGreaterThan(0);
  });

  it('writes agent-inspect trace files', async () => {
    const student: StudentProfile = {
      id: 'student-001',
      name: 'Alex',
      grade: 7,
      completedTopics: ['addition'],
      currentQuestion: 'What are fractions?',
    };

    const sessionId = `trace-test-${Date.now()}`;
    const traceDir = path.join(process.cwd(), '.agent-inspect', 'tutoring', sessionId);
    const agents = createAgents();

    await conductTutoringSession(student, 'fractions', sessionId, agents, {
      silent: true,
      traceDir,
    });

    const files = await fs.readdir(traceDir);
    expect(files.some((f) => f.endsWith('.jsonl'))).toBe(true);
  });
});
