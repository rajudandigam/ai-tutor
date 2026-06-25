import { config } from 'dotenv';
config();

import { conductTutoringSession, createAgents } from './tutoring-session';
import { StudentProfile } from './types/student';

async function main() {
  console.log('🎓 AI Tutoring System\n');

  const agents = createAgents();

  const student: StudentProfile = {
    id: 'student-001',
    name: 'Alex',
    grade: 7,
    completedTopics: ['addition', 'subtraction', 'multiplication', 'division'],
    currentQuestion: "I don't understand fractions",
    learningStyle: 'visual',
  };

  const sessionId = `session-${Date.now()}`;

  const result = await conductTutoringSession(student, 'fractions', sessionId, agents);

  console.log(`\n${'='.repeat(60)}`);
  console.log(`  Tutoring Session: ${student.name}`);
  console.log(`  Topic: fractions`);
  console.log('='.repeat(60));

  console.log(`\n[SESSION] Assessment Complete:`);
  console.log(`  Level: ${result.assessment.level}`);
  console.log(`  Knowledge: ${result.assessment.demonstratedKnowledge.join(', ')}`);
  console.log(`  Gaps: ${result.assessment.knowledgeGaps.join(', ')}`);

  console.log(`\n[SESSION] Lesson Plan Created:`);
  console.log(`  Steps: ${result.lessonPlan.steps.length}`);
  console.log(`  Duration: ${result.lessonPlan.totalEstimatedMinutes} minutes`);

  if (result.lessonPlan.missingPrerequisites.length > 0) {
    console.log(
      `  Prerequisites to cover: ${result.lessonPlan.missingPrerequisites.join(', ')}`
    );
  }

  console.log(`\n[SESSION] Teaching Step 1: ${result.firstLesson.step.topic}`);
  console.log(`\n--- Explanation ---`);
  console.log(result.firstLesson.explanation);
  console.log(`\n--- Comprehension Check ---`);
  console.log(result.firstLesson.comprehensionCheck);

  console.log('\n--- View Session Trace ---');
  console.log(`npx agent-inspect list --dir ./.agent-inspect/tutoring/${sessionId}`);
  console.log(`npx agent-inspect view <run-id> --dir ./.agent-inspect/tutoring/${sessionId}`);
}

if (require.main === module) {
  main().catch(console.error);
}
