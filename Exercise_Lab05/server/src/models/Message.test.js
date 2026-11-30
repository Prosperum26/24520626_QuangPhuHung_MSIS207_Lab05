import { describe, expect, it } from 'vitest';
import { Message, ROOM_IDS } from './Message.js';

const valid = { roomId: 'community-appeal', senderUid: 'u1', senderName: 'Hung', text: 'Xin chào' };

describe('Message schema', () => {
  it('has the two rooms of the case study', () => {
    expect(ROOM_IDS).toEqual(['community-appeal', 'hen-ho']);
  });

  it('accepts a valid message, defaults role to human and trims text', () => {
    const msg = new Message({ ...valid, text: '  hi  ' });
    expect(msg.validateSync()).toBeUndefined();
    expect(msg.role).toBe('human');
    expect(msg.text).toBe('hi');
  });

  it('requires roomId, senderUid, senderName and text', () => {
    const err = new Message({}).validateSync();
    expect(Object.keys(err.errors).sort()).toEqual(['roomId', 'senderName', 'senderUid', 'text']);
  });

  it('rejects unknown rooms, unknown roles and text over 500 characters', () => {
    const err = new Message({ ...valid, roomId: 'other', role: 'admin', text: 'x'.repeat(501) }).validateSync();
    expect(Object.keys(err.errors).sort()).toEqual(['role', 'roomId', 'text']);
  });

  it('has timestamps', () => {
    expect(Message.schema.options.timestamps).toBe(true);
  });
});
