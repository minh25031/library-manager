import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../api/axios";

/* GET BOOK DETAIL */
export const fetchBookDetailThunk = createAsyncThunk(
  "bookDetail/fetch",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/api/books/${id}`);
      return res.data;
    } catch {
      return rejectWithValue("Không tải được chi tiết sách");
    }
  }
);

/* UPDATE CATEGORY */
export const updateCategoryThunk = createAsyncThunk(
  "bookDetail/updateCategory",
  async ({ id, category }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`/api/books/${id}`, { category });
      return res.data;
    } catch {
      return rejectWithValue("Cập nhật danh mục thất bại");
    }
  }
);

/* BORROW BOOK (ở detail) */
export const borrowFromDetailThunk = createAsyncThunk(
  "bookDetail/borrow",
  async (bookId, { rejectWithValue }) => {
    try {
      await axios.post("/api/borrow-records", { bookId });
      return bookId;
    } catch {
      return rejectWithValue("Mượn sách thất bại");
    }
  }
);

/* FETCH BORROW HISTORY */
export const fetchBorrowHistoryThunk = createAsyncThunk(
  "bookDetail/history",
  async (bookId, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/api/borrow-records?bookId=${bookId}`);
      return res.data;
    } catch {
      return rejectWithValue("Không tải được lịch sử mượn");
    }
  }
);

const bookDetailSlice = createSlice({
  name: "bookDetail",
  initialState: {
    book: null,
    history: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearBookDetail: (state) => {
      state.book = null;
      state.history = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookDetailThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBookDetailThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.book = action.payload;
      })
      .addCase(fetchBookDetailThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateCategoryThunk.fulfilled, (state, action) => {
        state.book = action.payload;
      })
      .addCase(borrowFromDetailThunk.fulfilled, (state) => {
        if (state.book) state.book.status = "borrowed";
      })
      .addCase(fetchBorrowHistoryThunk.fulfilled, (state, action) => {
        state.history = action.payload;
      });
  },
});

export const { clearBookDetail } = bookDetailSlice.actions;
export default bookDetailSlice.reducer;
