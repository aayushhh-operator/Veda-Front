// ─── Shared Types (inlined from @vedaai/shared) ───────────────────────────────

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type QuestionType = 'mcq' | 'short_answer' | 'long_answer' | 'true_false';

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface QuestionConfig {
  type: QuestionType;
  count: number;
  marksPerQuestion: number;
  difficulty: DifficultyLevel;
}

export interface AssignmentInput {
  title: string;
  subject: string;
  grade: string;
  schoolName: string;
  dueDate: string;
  totalMarks: number;
  duration: number;
  questionConfigs: QuestionConfig[];
  additionalInstructions?: string;
  uploadedFileContent?: string;
}

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  marks: number;
  options?: string[];
  answerKey: string;
}

export interface Section {
  id: string;
  title: string;
  instruction: string;
  questionType: QuestionType;
  questions: Question[];
  totalMarks: number;
}

export interface GeneratedPaper {
  id: string;
  assignmentId: string;
  schoolName: string;
  subject: string;
  grade: string;
  duration: number;
  totalMarks: number;
  sections: Section[];
  createdAt: string;
}

export interface Assignment {
  id: string;
  input: AssignmentInput;
  status: JobStatus;
  jobId?: string;
  result?: GeneratedPaper;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export type WSMessage =
  | { type: 'JOB_STARTED'; assignmentId: string; message: string }
  | { type: 'JOB_PROGRESS'; assignmentId: string; progress: number; message: string }
  | { type: 'JOB_COMPLETED'; assignmentId: string; paper: GeneratedPaper }
  | { type: 'JOB_FAILED'; assignmentId: string; error: string };

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

import { z } from 'zod';

export const difficultyLevelSchema = z.enum(['easy', 'medium', 'hard']);
export const questionTypeSchema = z.enum(['mcq', 'short_answer', 'long_answer', 'true_false']);

export const questionConfigSchema = z.object({
  type: questionTypeSchema,
  count: z.number().int().positive('Count must be at least 1'),
  marksPerQuestion: z.number().int().positive('Marks must be at least 1'),
  difficulty: difficultyLevelSchema,
});

export const assignmentInputSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  subject: z.string().min(1, 'Subject is required').max(100),
  grade: z.string().min(1, 'Grade is required').max(20),
  schoolName: z.string().min(1, 'School name is required').max(200),
  dueDate: z.string().min(1, 'Due date is required'),
  totalMarks: z.number().int().positive('Total marks must be positive'),
  duration: z.number().int().positive('Duration must be positive'),
  questionConfigs: z
    .array(questionConfigSchema)
    .min(1, 'At least one question configuration is required'),
  additionalInstructions: z.string().max(2000).optional(),
  uploadedFileContent: z.string().optional(),
});
