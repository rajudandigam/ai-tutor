import { z } from 'zod';

export const LessonStepSchema = z.object({
  stepNumber: z.number(),
  topic: z.string(),
  description: z.string(),
  estimatedMinutes: z.number(),
  prerequisites: z.array(z.string()).optional(),
});

export type LessonStep = z.infer<typeof LessonStepSchema>;

export const LessonPlanSchema = z.object({
  targetTopic: z.string(),
  studentGrade: z.number(),
  steps: z.array(LessonStepSchema),
  totalEstimatedMinutes: z.number(),
  missingPrerequisites: z.array(z.string()),
});

export type LessonPlan = z.infer<typeof LessonPlanSchema>;
