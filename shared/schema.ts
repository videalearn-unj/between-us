import { z } from 'zod'
import { CATEGORIES, DOMAINS } from './types'

export const CardSchema = z.object({
  id: z.string().min(3), category: z.enum(CATEGORIES), title: z.string().min(2),
  depth: z.enum(['light', 'deep', 'unspoken']), prompt: z.string().min(10), instruction: z.string().min(5),
  interactionType: z.enum(['text', 'choice', 'multi', 'emotion', 'this_or_that', 'guess', 'conversation', 'dream_date', 'priority']),
  answerOptions: z.array(z.string()).optional(), answerGroups: z.array(z.object({ label: z.string().min(2), options: z.array(z.string()).min(2) })).optional(), playerRoles: z.enum(['both', 'self_and_guess']),
  estimatedDuration: z.number().positive(), psychologicalDomain: z.enum(DOMAINS),
  theoryReferenceId: z.string().optional(), staticInsight: z.string().min(10), discussionPrompt: z.string().min(5),
  reflectionOptions: z.array(z.string()).optional(), sensitivityTags: z.array(z.string()),
  mystery: z.boolean().optional(), skipAllowed: z.boolean(), aiEligible: z.boolean(), missionId: z.string().optional(), contentVersion: z.number(),
}).refine((c) => !['choice', 'multi', 'this_or_that', 'guess', 'priority'].includes(c.interactionType) || (c.answerOptions?.length ?? 0) >= 2,
  { message: 'kartu pilihan butuh minimal 2 opsi' })
  .refine((c) => c.interactionType !== 'dream_date' || (c.answerGroups?.length ?? 0) >= 2, { message: 'dream_date butuh minimal 2 kelompok' })

export const AnswerSchema = z.object({ text: z.string().max(1000).optional(), choice: z.array(z.string().max(120)).max(12).optional() })
export const ActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('roll') }), z.object({ type: z.literal('submit'), answer: AnswerSchema }),
  z.object({ type: z.literal('unlock') }), z.object({ type: z.literal('confirm') }), z.object({ type: z.literal('skip') }),
  z.object({ type: z.literal('pause') }), z.object({ type: z.literal('resume') }), z.object({ type: z.literal('finish') }),
  z.object({ type: z.literal('checkin'), value: z.string().min(1).max(60) }),
]).and(z.object({ actionId: z.string().min(4).max(64) }))
