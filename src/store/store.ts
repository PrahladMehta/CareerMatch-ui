import { configureStore } from "@reduxjs/toolkit";
import conversationsReducer from "./slices/conversationsSlice";
import authReducer from "./slices/authSlice";
import type { ThunkAction, Action } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {
    conversations: conversationsReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: [],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
