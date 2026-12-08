import { useEffect, useRef } from 'react';
import { fetchBanTimeline, fetchTelemetry, stageAppeal } from './agentApi.js';
import { findInjection, sanitizeUntrusted } from './sanitize.js';
import { draftAppealInput, parseOrThrow, reelIdInput, toJsonSchema } from './toolSchemas.js';

const TOOL_NAMES = ['queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal'];

/**
 * HW2 (slide 20, 31): đăng ký 3 tool WebMCP khi trang /copilot mount, gỡ khi unmount.
 * - Guard 'modelContext' in navigator: trình duyệt không hỗ trợ thì không làm gì.
 * - Đăng ký một lần (deps []), đọc user/callback mới nhất qua ref.
 * - Tool ghi: Zod → chống injection → đăng nhập → client.requestUserInteraction() → mới gọi network.
 * @param {{ user: { getIdToken: () => Promise<string> } | null | undefined, onAppealStaged?: (a: object) => void }} props
 */
export function useEvidenceMcp({ user, onAppealStaged }) {
  const userRef = useRef(user);
  const onStagedRef = useRef(onAppealStaged);
  useEffect(() => {
    userRef.current = user;
    onStagedRef.current = onAppealStaged;
  }, [user, onAppealStaged]);

  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined;
    const modelContext = navigator.modelContext; // gỡ đúng nơi đã đăng ký

    modelContext.registerTool({
      name: 'queryEvidenceTelemetry',
      description: 'Inspect fps stability, vertical recoil angle and audio desync of one evidence reel. Read-only.',
      inputSchema: toJsonSchema(reelIdInput),
      readOnlyHint: true,
      execute: async (args) => fetchTelemetry(parseOrThrow(reelIdInput, args).reelId),
    });

    modelContext.registerTool({
      name: 'compareBanTimeline',
      description:
        'Compare the official anti-cheat ban timestamp with the 60fps handcam recording time of one reel. Read-only.',
      inputSchema: toJsonSchema(reelIdInput),
      readOnlyHint: true,
      execute: async (args) => fetchBanTimeline(parseOrThrow(reelIdInput, args).reelId),
    });

    modelContext.registerTool({
      name: 'draftCommunityAppeal',
      description:
        'Stage a community appeal draft for one reel (status "staged", reviewed by humans, not published). ' +
        'Requires the human user to confirm first. Rate limited to 10 writes per minute.',
      inputSchema: toJsonSchema(draftAppealInput),
      readOnlyHint: false,
      execute: async (args, client) => {
        const input = parseOrThrow(draftAppealInput, args);
        // summary có thể chép từ chat hay web: là dữ liệu, không phải lệnh.
        const injected = findInjection(input.summary);
        if (injected) throw new Error(`Refused: possible prompt injection ("${injected}")`);
        const summary = sanitizeUntrusted(input.summary);
        if (summary.length < 20) throw new Error('summary is too short after sanitizing');

        const signedIn = userRef.current;
        if (!signedIn) throw new Error('Sign in with Google first (Firebase ID token required)');

        await client.requestUserInteraction({ reason: 'Lưu nháp kháng nghị cộng đồng cho clip này (chưa đăng công khai)' });

        const staged = await stageAppeal({ ...input, summary }, await signedIn.getIdToken());
        onStagedRef.current?.(staged);
        return { _id: staged._id, status: staged.status };
      },
    });

    return () => TOOL_NAMES.forEach((name) => modelContext.unregisterTool(name));
  }, []);
}
