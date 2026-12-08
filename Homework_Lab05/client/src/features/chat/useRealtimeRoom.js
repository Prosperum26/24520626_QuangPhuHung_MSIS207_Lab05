import Pusher from 'pusher-js';
import { useEffect, useState } from 'react';
import { useAppDispatch } from '../../context/AppProvider.jsx';

// Key Pusher là cấu hình công khai (VITE_*). Đọc lúc chạy để thiếu .env thì trang vẫn chạy.
const pusherConfig = () => ({ key: import.meta.env.VITE_PUSHER_KEY, cluster: import.meta.env.VITE_PUSHER_CLUSTER });

/**
 * HW3 (slide 21): một WebSocket cho một phòng, không leak.
 * - deps chỉ [roomId, dispatch]: tin mới về không mở socket mới (dispatch ổn định, không có messages trong deps).
 * - cleanup đủ 3 bước: unbind_all → unsubscribe → disconnect, chạy khi đổi phòng và khi rời trang.
 * Tin về đi thẳng vào reducer chung (APPEND_MESSAGE, tự bỏ tin trùng và tin phòng khác).
 * @param {string} roomId
 * @returns {string} trạng thái Pusher: connecting, connected, unavailable, ... hoặc disabled khi thiếu key
 */
export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState(() => (pusherConfig().key ? 'connecting' : 'disabled'));

  useEffect(() => {
    const { key, cluster } = pusherConfig();
    if (!key) return undefined;
    const channelName = `room-${roomId}`;
    const pusher = new Pusher(key, { cluster });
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
