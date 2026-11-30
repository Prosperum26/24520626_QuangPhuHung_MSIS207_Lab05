import { useEffect, useRef } from 'react';
import { updateReelTelemetry } from '../ex1-reels/reelsApi.js';
import { postMessage } from '../ex2-realtime/chatApi.js';
import { ROOMS } from '../ex2-realtime/rooms.js';

/**
 * Ex 3.2 (slide 16, 27) + Challenge D (slide 28): tool WebMCP có ghi dữ liệu.
 * Thứ tự trong execute: kiểm input → kiểm đăng nhập → client.requestUserInteraction() → mới gọi network.
 * Người dùng huỷ thì requestUserInteraction reject, không có request nào được gửi.
 * Đăng ký một lần (deps []), đọc user/callback mới nhất qua ref; unregisterTool khi unmount.
 * @param {{ user: import('firebase/auth').User | null | undefined, onReelUpdated: (reel: object) => void }} props
 */
export function useWebMcpChatTools({ user, onReelUpdated }) {
  const userRef = useRef(user);
  const onReelUpdatedRef = useRef(onReelUpdated);
  useEffect(() => {
    userRef.current = user;
    onReelUpdatedRef.current = onReelUpdated;
  }, [user, onReelUpdated]);

  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined;
    const modelContext = navigator.modelContext;

    const requireUser = () => {
      if (!userRef.current) throw new Error('Sign in with Google first (Firebase ID token required)');
      return userRef.current;
    };

    modelContext.registerTool({
      name: 'sendSupportMessage',
      description:
        'Post a public appeal message to a chat room as an agent. Requires the human user to confirm first. ' +
        'Rate limited to 10 writes per minute.',
      parameters: {
        type: 'object',
        properties: {
          roomId: { type: 'string', enum: ROOMS.map((r) => r.id) },
          message: { type: 'string', minLength: 1, maxLength: 500 },
        },
        required: ['roomId', 'message'],
      },
      readOnlyHint: false,
      execute: async ({ roomId, message } = {}, client) => {
        const room = ROOMS.find((r) => r.id === roomId);
        if (!room) throw new Error('Unknown room');
        const text = typeof message === 'string' ? message.trim() : '';
        if (text.length < 1 || text.length > 500) throw new Error('message must be 1–500 characters');
        const signedIn = requireUser();

        await client.requestUserInteraction({ reason: `Đăng tin công khai vào phòng "${room.name}" dưới tên bạn` });

        const saved = await postMessage(roomId, text, await signedIn.getIdToken(), 'agent');
        return { _id: saved._id, roomId: saved.roomId, role: saved.role };
      },
    });

    modelContext.registerTool({
      name: 'mutateReelTelemetry',
      description:
        'Correct the FPS or vertical recoil telemetry of one evidence reel (use searchEvidenceClips to find reelId). ' +
        'Requires the human user to confirm first. Rate limited to 10 writes per minute.',
      parameters: {
        type: 'object',
        properties: {
          reelId: { type: 'string' },
          fps: { type: 'number', minimum: 1, maximum: 240 },
          verticalRecoilDeg: { type: 'number', minimum: 0, maximum: 90 },
        },
        required: ['reelId'],
      },
      readOnlyHint: false,
      execute: async ({ reelId, fps, verticalRecoilDeg } = {}, client) => {
        if (typeof reelId !== 'string' || !reelId) throw new Error('reelId is required');
        const changes = {};
        if (fps !== undefined) {
          if (typeof fps !== 'number' || fps < 1 || fps > 240) throw new Error('fps must be 1–240');
          changes.fps = fps;
        }
        if (verticalRecoilDeg !== undefined) {
          if (typeof verticalRecoilDeg !== 'number' || verticalRecoilDeg < 0 || verticalRecoilDeg > 90) {
            throw new Error('verticalRecoilDeg must be 0–90');
          }
          changes.verticalRecoilDeg = verticalRecoilDeg;
        }
        if (Object.keys(changes).length === 0) throw new Error('Nothing to update');
        const signedIn = requireUser();

        await client.requestUserInteraction({ reason: 'Sửa dữ liệu telemetry của một reel bằng chứng' });

        const updated = await updateReelTelemetry(reelId, changes, await signedIn.getIdToken());
        onReelUpdatedRef.current?.(updated);
        return { _id: updated._id, fps: updated.fps, verticalRecoilDeg: updated.verticalRecoilDeg };
      },
    });

    return () => {
      modelContext.unregisterTool('sendSupportMessage');
      modelContext.unregisterTool('mutateReelTelemetry');
    };
  }, []);
}
