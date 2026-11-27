import { createContext, useContext, useEffect, useReducer } from 'react';
import { appReducer, initialState } from './appReducer.js';

// Tách 2 context: component chỉ cần dispatch (ví dụ ThemeToggle) đọc AppDispatchContext,
// mà dispatch của useReducer không bao giờ đổi, nên nó không render lại khi state đổi.
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Đồng bộ theme lên <html>: side-effect nằm ở đây, không nằm trong reducer.
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

/** @returns {import('./appReducer.js').AppState} */
export function useAppState() {
  const state = useContext(AppStateContext);
  if (state === null) throw new Error('useAppState must be used inside <AppProvider>');
  return state;
}

/** @returns {import('react').Dispatch<import('./appReducer.js').AppAction>} */
export function useAppDispatch() {
  const dispatch = useContext(AppDispatchContext);
  if (dispatch === null) throw new Error('useAppDispatch must be used inside <AppProvider>');
  return dispatch;
}
