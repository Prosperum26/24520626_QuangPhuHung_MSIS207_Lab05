import evidence from './evidence.json';

/**
 * @typedef {{ _id: string, title: string, tag: 'Himass' | 'TanVuu', fps: number, verticalRecoilDeg: number }} Clip
 * @typedef {{ theme: 'dark' | 'light', evidenceList: Clip[], filterTag: string | null, currentPage: number, pageSize: number }} AppState
 * @typedef {{ type: 'TOGGLE_THEME' } | { type: 'SET_FILTER', payload: string | null } | { type: 'SET_PAGE', payload: number }} AppAction
 */

/** @type {AppState} */
export const initialState = {
  theme: 'dark',
  evidenceList: evidence,
  filterTag: null,
  currentPage: 1,
  pageSize: 6,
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
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
