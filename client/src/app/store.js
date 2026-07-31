import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import uiReducer from '../features/ui/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    // Additional feature slices (jobs, companies, applications, notifications,
    // admin) are added here as each module is built in later phases.
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // dates/files in payloads are common in this app
    }),
  devTools: import.meta.env.MODE !== 'production',
});

export default store;
