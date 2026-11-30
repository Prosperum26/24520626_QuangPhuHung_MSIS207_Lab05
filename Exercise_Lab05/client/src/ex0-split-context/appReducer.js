import evidence from './evidence.json';

/**
 * @typedef {{ _id: string, title: string, tag: 'Himass' | 'TanVuu', fps: number, verticalRecoilDeg: number }} Clip
 * @typedef {{ _id: string, roomId: string, senderUid: string, senderName: string, role: 'human' | 'agent', text: string, createdAt: string }} ChatMessage
 * @typedef {{ theme: 'dark' | 'light', evidenceList: Clip[], filterTag: string | null, currentPage: number, pageSize: number,
 *   activeRoom: string, messages: ChatMessage[] }} AppState
 * @typedef {{ type: 'TOGGLE_THEME' } | { type: 'SET_FILTER', payload: string | null } | { type: 'SET_PAGE', payload: number }
 *   | { type: 'SET_ROOM', payload: string } | { type: 'SET_MESSAGES', payload: ChatMessage[] } | { type: 'APPEND_MESSAGE', payload: ChatMessage }} AppAction
 */

/** @type {AppState} */
export const initialState = {
  theme: 'dark',
  evidenceList: evidence,
  filterTag: null,
  currentPage: 1,
  pageSize: 6,
  // Ex 2: chat realtime
  activeRoom: 'community-appeal',
  messages: [],
};

/**
 * Reducer thuần: không fetch, không chạm DOM, không localStorage.
 * Đồng bộ theme lên DOM nằm ở AppProvider (useEffect), không ở đây.
 * @param {AppState} state
 * @param {AppAction} action
 * @returns {AppState}
 */
export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case 'SET_FILTER':
      return { ...state, filterTag: action.payload, currentPage: 1 };
    case 'SET_PAGE':
      return { ...state, currentPage: action.payload };
    // Ex 2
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
