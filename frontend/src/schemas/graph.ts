import { z } from 'zod';

export const GraphNodeTypeSchema = z.enum([
  'account',
  'device',
  'ip',
  'phone',
  'transaction',
]);

export const RiskStateSchema = z.enum(['none', 'suspicious', 'cleared']);
export type RiskState = z.infer<typeof RiskStateSchema>;

export const GraphNodeSchema = z.object({
  id: z.string(),
  type: GraphNodeTypeSchema,
  label: z.string(),
  riskState: RiskStateSchema.default('none'),
  props: z.record(z.string(), z.unknown()).default({}),
});

export type GraphNode = z.infer<typeof GraphNodeSchema>;

export const GraphEdgeTypeSchema = z.enum([
  'USES_DEVICE',
  'USES_IP',
  'HAS_PHONE',
  'SENDS',
  'TO',
  'TRANSFER',
]);

export const GraphEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  type: GraphEdgeTypeSchema,
  label: z.string(),
  isCycle: z.boolean().default(false),
  amount: z.number().optional(),
  timestamp: z.string().optional(),
  props: z.record(z.string(), z.unknown()).default({}),
});

export type GraphEdge = z.infer<typeof GraphEdgeSchema>;

export const GraphDataSchema = z.object({
  nodes: z.array(GraphNodeSchema),
  edges: z.array(GraphEdgeSchema),
  summary: z.record(z.string(), z.unknown()).optional(),
  synthetic: z.boolean().default(true),
});

export type GraphData = z.infer<typeof GraphDataSchema>;
