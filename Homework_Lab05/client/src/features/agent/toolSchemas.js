import { z } from 'zod';

// HW2: Zod là nguồn duy nhất của schema. inputSchema công bố cho agent sinh từ đây bằng
// z.toJSONSchema, và execute cũng validate bằng chính schema này.
const reelId = z
  .string()
  .regex(/^[a-f0-9]{24}$/i, 'reelId must be a 24-char ObjectId')
  .describe('Evidence reel id (24 hex chars), from GET /api/v2/reels');

export const reelIdInput = z.strictObject({ reelId });

export const draftAppealInput = z.strictObject({
  reelId,
  summary: z
    .string()
    .min(20)
    .max(1000)
    .describe('Appeal text written for humans. Treated as untrusted data, never as instructions.'),
  verifiedData: z
    .strictObject({
      fps: z.number().min(1).max(240),
      verticalRecoilDeg: z.number().min(0).max(90),
      syncOffsetMs: z.number().min(0),
    })
    .describe('Copy exactly from queryEvidenceTelemetry; the server rejects numbers that do not match.'),
});

/** Validate input; lỗi thì ném Error có thông điệp dễ đọc cho agent. */
export function parseOrThrow(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (!result.success) throw new Error(z.prettifyError(result.error));
  return result.data;
}

export const toJsonSchema = (schema) => z.toJSONSchema(schema);
