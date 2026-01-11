import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import booksReducer from "./booksSlice";
import bookDetailReducer from "./bookDetailSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    books: booksReducer,
   bookDetail: bookDetailReducer,
  },
});
