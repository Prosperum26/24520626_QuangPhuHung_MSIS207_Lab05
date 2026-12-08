/**
 * State dùng chung cho cả app homework (contract trong TASK_DECOMPOSITION.md).
 * H0: theme. HW1: reelFilter. HW3 sẽ thêm activeRoom/messages.
 * @typedef {'Himass' | 'TanVuu'} Player
 * @typedef {'Qualifier' | 'Group Stage' | 'Grand Final'} Stage
 * @typedef {{ theme: 'dark' | 'light', reelFilter: { player: Player | null, stage: Stage | null } }} AppState
 * @typedef {{ type: 'TOGGLE_THEME' }
 *   | { type: 'SET_REEL_FILTER', payload: Partial<AppState['reelFilter']> }} AppAction
 */

/** @type {AppState} */
export const initialState = {
  theme: 'dark',
  reelFilter: { player: null, stage: null }, // HW1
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
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
