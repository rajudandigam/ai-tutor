import { z } from 'zod';

export const StudentProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  grade: z.number().min(1).max(12),
  currentLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  completedTopics: z.array(z.string()),
  currentQuestion: z.string().optional(),
  learningStyle: z.enum(['visual', 'auditory', 'kinesthetic']).optional(),
});

export type StudentProfile = z.infer<typeof StudentProfileSchema>;

export const AssessmentResultSchema = z.object({
  level: z.enum(['grade-k-2', 'grade-3-5', 'grade-6-8', 'grade-9-12', 'college']),
  demonstratedKnowledge: z.array(z.string()),
  knowledgeGaps: z.array(z.string()),
  reasoning: z.string(),
});

export type AssessmentResult = z.infer<typeof AssessmentResultSchema>;
