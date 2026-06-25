import { inspectRun } from 'agent-inspect';
import { AssessmentAgent } from './agents/assessment-agent';
import { CurriculumAgent } from './agents/curriculum-agent';
import { ExplanationAgent } from './agents/explanation-agent';
import { createLLMClient } from './adapters/create-llm-client';
import { StudentProfile } from './types/student';
import { LessonPlan } from './types/lesson';
import { AssessmentResult } from './types/student';

export interface TutoringSessionResult {
  assessment: AssessmentResult;
  lessonPlan: LessonPlan;
  firstLesson: {
    step: LessonPlan['steps'][0];
    explanation: string;
    comprehensionCheck: string;
  };
  nextSteps: LessonPlan['steps'];
}

export interface TutoringAgents {
  assessmentAgent: AssessmentAgent;
  curriculumAgent: CurriculumAgent;
  explanationAgent: ExplanationAgent;
}

export function createAgents(): TutoringAgents {
  const llm = createLLMClient();
  return {
    assessmentAgent: new AssessmentAgent(llm),
    curriculumAgent: new CurriculumAgent(llm),
    explanationAgent: new ExplanationAgent(llm),
  };
}

export async function conductTutoringSession(
  student: StudentProfile,
  targetTopic: string,
  sessionId: string,
  agents: TutoringAgents,
  options: { silent?: boolean; traceDir?: string } = {}
): Promise<TutoringSessionResult> {
  const traceDir = options.traceDir ?? `./.agent-inspect/tutoring/${sessionId}`;

  return await inspectRun(
    `tutoring-session-${sessionId}`,
    async () => {
      const assessment = await agents.assessmentAgent.assessStudent(student);

      const lessonPlan = await agents.curriculumAgent.planLesson(
        targetTopic,
        student,
        assessment
      );

      const firstStep = lessonPlan.steps[0];
      const explanation = await agents.explanationAgent.generateExplanation(
        firstStep,
        student
      );

      const checkQuestion = await agents.explanationAgent.generateComprehensionCheck(
        firstStep,
        explanation,
        student
      );

      return {
        assessment,
        lessonPlan,
        firstLesson: {
          step: firstStep,
          explanation,
          comprehensionCheck: checkQuestion,
        },
        nextSteps: lessonPlan.steps.slice(1),
      };
    },
    { traceDir, silent: options.silent ?? false }
  );
}
