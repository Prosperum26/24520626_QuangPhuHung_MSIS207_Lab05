import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Message } from '../models/Message.js';
import { closeMemoryDb, connectMemoryReplSet } from '../test/memoryDb.js';
import { SCOPED_PIPELINE, watchMessages } from './changeStream.js';

const base = { roomId: 'hen-ho', senderUid: 'u1', senderName: 'Khiem', text: 'Xoay góc B đi' };
const silent = { error: () => {} };
// Driver mở stream bất đồng bộ; chờ một nhịp để không lỡ insert đầu tiên.
const settle = () => new Promise((r) => setTimeout(r, 400));

let watcher;

beforeAll(connectMemoryReplSet, 60_000);
afterEach(async () => {
  await watcher?.close();
  vi.restoreAllMocks();
});
afterAll(closeMemoryDb);

describe('watchMessages (H3-02)', () => {
  it('uses a scoped pipeline: inserts in the 2 rooms only, projected fields only', () => {
    expect(SCOPED_PIPELINE[0]).toEqual({
      $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ['community-appeal', 'hen-ho'] } },
    });
    expect(SCOPED_PIPELINE[1].$project).not.toHaveProperty('fullDocument.senderUid');
  });

  it('pushes each insert to room-<roomId> as new-message, without senderUid', async () => {
    const trigger = vi.fn(async () => {});
    watcher = watchMessages({ trigger, log: silent });
    await settle();

    const doc = await Message.create(base);
    await vi.waitFor(() => expect(trigger).toHaveBeenCalledTimes(1), { timeout: 5000 });

    const [channel, event, payload] = trigger.mock.calls[0];
    expect(channel).toBe('room-hen-ho');
    expect(event).toBe('new-message');
    expect(payload).toEqual({
      _id: doc.id,
      roomId: 'hen-ho',
      senderName: 'Khiem',
      text: 'Xoay góc B đi',
      createdAt: doc.createdAt.toISOString(),
    });
  });

  it('ignores updates, deletes and rooms outside the scope', async () => {
    const doc = await Message.create(base);
    const trigger = vi.fn(async () => {});
    watcher = watchMessages({ trigger, log: silent });
    await settle();

    await Message.updateOne({ _id: doc._id }, { text: 'sửa' });
    await Message.deleteOne({ _id: doc._id });
    // Ghi thẳng vào collection, vượt qua enum của schema: stream vẫn không được đẩy phòng lạ.
    await Message.collection.insertOne({ ...base, roomId: 'secret-room', createdAt: new Date() });
    await Message.create({ ...base, roomId: 'community-appeal', text: 'mới' });
    await vi.waitFor(() => expect(trigger).toHaveBeenCalledTimes(1), { timeout: 5000 });
    expect(trigger.mock.calls[0][0]).toBe('room-community-appeal');
    expect(trigger.mock.calls[0][2].text).toBe('mới');
  });

  it('closes a failed stream and opens a new one after retryMs', async () => {
    const realWatch = Message.watch.bind(Message);
    const streams = [];
    vi.spyOn(Message, 'watch').mockImplementation((...args) => {
      const s = realWatch(...args);
      streams.push(s);
      return s;
    });
    const trigger = vi.fn(async () => {});
    watcher = watchMessages({ trigger, retryMs: 50, log: silent });
    await settle();

    streams[0].emit('error', new Error('network blip'));
    await vi.waitFor(() => expect(streams).toHaveLength(2), { timeout: 2000 });
    expect(streams[0].closed).toBe(true);
    await settle();

    await Message.create({ ...base, text: 'sau khi phục hồi' });
    await vi.waitFor(() => expect(trigger).toHaveBeenCalledTimes(1), { timeout: 5000 });
    expect(trigger.mock.calls[0][2].text).toBe('sau khi phục hồi');
  });

  it('pushes in insert order even when an earlier Pusher call is slower', async () => {
    // Lỗi thấy khi chạy thật: 20 trigger chạy song song nên tin đến client sai thứ tự.
    const finished = [];
    const trigger = async (channel, event, payload) => {
      const n = Number(payload.text);
      await new Promise((r) => setTimeout(r, n === 1 ? 300 : 10));
      finished.push(n);
    };
    watcher = watchMessages({ trigger, log: silent });
    await settle();

    await Message.insertMany([1, 2, 3, 4, 5].map((n) => ({ ...base, text: String(n) })));
    await vi.waitFor(() => expect(finished).toHaveLength(5), { timeout: 5000 });
    expect(finished).toEqual([1, 2, 3, 4, 5]);
  });

  it('a failing Pusher call is logged and does not stop the stream', async () => {
    // Stub thường, không dùng vi.fn: Vitest 5 đánh lỗi test khi promise của vi.fn bị reject.
    const errors = [];
    const sent = [];
    const trigger = async (channel, event, payload) => {
      sent.push(payload.text);
      if (sent.length === 1) throw new Error('pusher 500');
    };
    watcher = watchMessages({ trigger, log: { error: (...a) => errors.push(a) } });
    await settle();

    await Message.create({ ...base, text: 'một' });
    await Message.create({ ...base, text: 'hai' });
    await vi.waitFor(() => expect(sent).toEqual(['một', 'hai']), { timeout: 5000 });
    await vi.waitFor(() => expect(errors).toHaveLength(1));
  });
});
