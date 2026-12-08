/**
 * State dùng chung cho cả app homework (contract trong TASK_DECOMPOSITION.md).
 * H0: theme. HW1: reelFilter. HW3: activeRoom, messages.
 * @typedef {'Himass' | 'TanVuu'} Player
 * @typedef {'Qualifier' | 'Group Stage' | 'Grand Final'} Stage
 * @typedef {{ _id: string, roomId: string, senderName: string, text: string, createdAt: string }} ChatMessage
 * @typedef {{ theme: 'dark' | 'light', reelFilter: { player: Player | null, stage: Stage | null },
 *   activeRoom: string, messages: ChatMessage[] }} AppState
 * @typedef {{ type: 'TOGGLE_THEME' }
 *   | { type: 'SET_REEL_FILTER', payload: Partial<AppState['reelFilter']> }
 *   | { type: 'SET_ROOM', payload: string } | { type: 'SET_MESSAGES', payload: ChatMessage[] }
 *   | { type: 'APPEND_MESSAGE', payload: ChatMessage }} AppAction
 */

/** @type {AppState} */
export const initialState = {
  theme: 'dark',
  reelFilter: { player: null, stage: null }, // HW1
  activeRoom: 'community-appeal', // HW3
  messages: [], // HW3
};

/**
 * Reducer thuần: không fetch, không chạm DOM, không localStorage.
 * @param {AppState} state
 * @param {AppAction} action
 * @returns {AppState}
 */
export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    // HW1: chỉ lưu tiêu chí lọc; danh sách đã lọc được tính lại lúc render (derived), không lưu vào state.
    case 'SET_REEL_FILTER':
      return { ...state, reelFilter: { ...state.reelFilter, ...action.payload } };
    // HW3
    case 'SET_ROOM':
      if (action.payload === state.activeRoom) return state;
      return { ...state, activeRoom: action.payload, messages: [] };
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };
    case 'APPEND_MESSAGE': {
      const msg = action.payload;
      // Cùng một tin có thể về hai lần (phản hồi POST và event Pusher) hoặc về trễ từ phòng cũ.
      if (msg.roomId !== state.activeRoom || state.messages.some((m) => m._id === msg._id)) return state;
      return { ...state, messages: [...state.messages, msg] };
    }
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
