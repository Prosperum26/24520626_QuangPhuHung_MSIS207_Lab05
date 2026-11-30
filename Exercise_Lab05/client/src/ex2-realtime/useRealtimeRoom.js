import Pusher from 'pusher-js';
import { useEffect, useState } from 'react';
import { useAppDispatch } from '../ex0-split-context/AppProvider.jsx';

const PUSHER_KEY = import.meta.env.VITE_PUSHER_KEY;

/**
 * Ex 2.1 (slide 21): một socket cho một phòng, không leak.
 * - deps chỉ [roomId, dispatch]: tin mới về không mở socket mới (dispatch ổn định).
 * - cleanup đủ 3 bước theo slide: unbind_all → unsubscribe → disconnect,
 *   chạy khi đổi phòng và khi rời trang.
 * Tin về đi thẳng vào reducer chung (APPEND_MESSAGE).
 * @param {string} roomId
 * @returns {string} trạng thái kết nối Pusher (connecting, connected, unavailable, ...)
 */
export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState(PUSHER_KEY ? 'connecting' : 'disabled');

  useEffect(() => {
    if (!PUSHER_KEY) return undefined; // thiếu .env: trang vẫn chạy, chỉ không có realtime
    const channelName = `room-${roomId}`;
    const pusher = new Pusher(PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    pusher.connection.bind('state_change', ({ current }) => setStatus(current));

    const channel = pusher.subscribe(channelName);
    channel.bind('new-message', (message) => dispatch({ type: 'APPEND_MESSAGE', payload: message }));

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]);

  return status;
}
