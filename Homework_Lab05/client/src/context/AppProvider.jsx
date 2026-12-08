import { createContext, useContext, useEffect, useReducer } from 'react';
import { appReducer, initialState } from './appReducer.js';

// Split Context: component chỉ cần dispatch đọc AppDispatchContext; dispatch của
// useReducer không bao giờ đổi, nên component đó không render lại khi state đổi.
const AppStateContext = createContext(null);
const AppDispatchContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Side-effect đồng bộ theme lên <html> nằm ở đây, không nằm trong reducer.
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
