import { z } from 'zod';
import { USER_ROLES } from './auth';

export const CasePrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export type CasePriority = z.infer<typeof CasePrioritySchema>;

export const CaseStatusSchema = z.enum([
  'OPEN',
  'INVESTIGATING',
  'PENDING_DECISION',
  'FROZEN',
  'SAR_FILED',
  'ESCALATED',
  'DISMISSED',
]);
export type CaseStatus = z.infer<typeof CaseStatusSchema>;

export const DecisionActionSchema = z.enum([
  'FREEZE_ASSETS',
  'FILE_SAR',
  'ESCALATE_L2',
  'REQUEST_MORE_INFO',
  'CLOSE_FALSE_POSITIVE',
]);
export type DecisionAction = z.infer<typeof DecisionActionSchema>;

export const PolicyCitationSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  similarity: z.number().min(0).max(1),
  excerpt: z.string(),
  statute: z.string(),
});
export type PolicyCitation = z.infer<typeof PolicyCitationSchema>;

export const EvidenceItemSummarySchema = z.object({
  title: z.string(),
  weight: z.number(),
  contributionPct: number(),
  queryRef: z.string(),
  summary: z.string(),
});
function number() {
  return z.number();
}
export type EvidenceItemSummary = z.infer<typeof EvidenceItemSummarySchema>;

export const CaseDocketSchema = z.object({
  id: z.string(),
  targetAccount: z.string(),
  targetEntityName: z.string(),
  priority: CasePrioritySchema,
  status: CaseStatusSchema,
  noisyOrScore: z.number().min(0).max(1),
  recommendation: DecisionActionSchema,
  evidenceCount: z.number(),
  assignedTo: z.string(),
  updatedAt: z.string(),
  synthetic: z.boolean().default(true),
  policies: z.array(PolicyCitationSchema).default([]),
  evidenceSummary: z.array(EvidenceItemSummarySchema).default([]),
});
export type CaseDocket = z.infer<typeof CaseDocketSchema>;

export const AuditLogEntrySchema = z.object({
  seq: z.number(),
  id: z.string(),
  action: z.string(),
  actorEmail: z.string(),
  actorRole: z.enum(USER_ROLES),
  caseId: z.string(),
  rationale: z.string(),
  prevHash: z.string(),
  entryHash: z.string(),
  timestamp: z.string(),
  metadata: z.record(z.string(), z.unknown()).default({}),
});
export type AuditLogEntry = z.infer<typeof AuditLogEntrySchema>;

export const DecisionSubmissionSchema = z.object({
  caseId: z.string(),
  action: DecisionActionSchema,
  rationale: z.string().min(15, 'Regulatory rationale must be at least 15 characters long'),
  policyConfirmed: z.literal(true, {
    message: 'You must confirm compliance with AML/CFT regulatory guidelines before submitting.',
  }),
});
export type DecisionSubmission = z.infer<typeof DecisionSubmissionSchema>;
