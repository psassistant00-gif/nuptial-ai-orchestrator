import { z } from "zod";
import crypto from "node:crypto";
import type { GeGame } from "@shared/guestExperienceSchema";

/**
 * Couple games. Correct answers live on the server. The client only ever receives
 * questions and options, and scoring happens on submit, so answers cannot be read
 * out of the page.
 */

export const questionSchema = z.object({
  id: z.string().min(1).max(40),
  prompt: z.string().trim().min(3).max(200),
  options: z.array(z.string().trim().min(1).max(80)).min(2).max(6),
  answerIndex: z.number().int().min(0),
  reveal: z.string().trim().max(200).optional(),
}).refine((q) => q.answerIndex < q.options.length, { message: "answerIndex must point at an option" });

export type Question = z.infer<typeof questionSchema>;

export const gameInputSchema = z.object({
  kind: z.enum(["couple_quiz", "bride_or_groom"]),
  title: z.string().trim().min(2).max(80),
  questions: z.array(z.object({
    id: z.string().min(1).max(40).optional(),
    prompt: z.string(), options: z.array(z.string()), answerIndex: z.number(), reveal: z.string().optional(),
  })).min(1).max(20),
});

/** Validates planner/couple-authored questions and assigns ids. Throws a ZodError on bad input. */
export function normalizeQuestions(input: { id?: string; prompt: string; options: string[]; answerIndex: number; reveal?: string }[]): Question[] {
  return input.map((q) => questionSchema.parse({ ...q, id: q.id || crypto.randomBytes(4).toString("hex") }));
}

export function publicQuestions(game: Pick<GeGame, "questions">): { id: string; prompt: string; options: string[] }[] {
  return (game.questions as Question[]).map((q) => ({ id: q.id, prompt: q.prompt, options: q.options }));
}

export interface ScoreResult {
  score: number;
  maxScore: number;
  review: { questionId: string; correct: boolean; correctIndex: number; reveal?: string }[];
  answers: { questionId: string; optionIndex: number | null }[];
}

export function scoreAnswers(game: Pick<GeGame, "questions">, submitted: { questionId: string; optionIndex: number }[]): ScoreResult {
  const questions = game.questions as Question[];
  // Last answer wins per question; unknown ids and out-of-range options are ignored (count as wrong).
  const byId = new Map<string, number>();
  for (const a of submitted) {
    if (a && typeof a.questionId === "string" && Number.isInteger(a.optionIndex)) byId.set(a.questionId, a.optionIndex);
  }
  let score = 0;
  const review: ScoreResult["review"] = [];
  const answers: ScoreResult["answers"] = [];
  for (const q of questions) {
    const picked = byId.get(q.id);
    const valid = picked !== undefined && picked >= 0 && picked < q.options.length;
    const correct = valid && picked === q.answerIndex;
    if (correct) score += 1;
    review.push({ questionId: q.id, correct, correctIndex: q.answerIndex, reveal: q.reveal });
    answers.push({ questionId: q.id, optionIndex: valid ? picked! : null });
  }
  return { score, maxScore: questions.length, review, answers };
}

/** Display name for shared surfaces: first name plus last initial. */
export function displayName(full: string): string {
  const parts = full.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}
