import { configureStore } from "@reduxjs/toolkit"
import authSlice from "./slices/authSlice"
import quizSlice from "./slices/quizSlice"
import resultSlice from "./slices/resultSlice"

export const store = configureStore({
  reducer: {
    auth: authSlice,
    quiz: quizSlice,
    result: resultSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }),
})
