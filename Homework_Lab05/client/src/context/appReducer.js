/**
 * State dùng chung cho cả app homework. H0 chỉ có theme; HW1 thêm reelFilter,
 * HW3 thêm activeRoom/messages (xem contract trong TASK_DECOMPOSITION.md).
 * @typedef {{ theme: 'dark' | 'light' }} AppState
 * @typedef {{ type: 'TOGGLE_THEME' }} AppAction
 */

/** @type {AppState} */
export const initialState = {
  theme: 'dark',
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
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
