import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../api/axios";

/* GET BOOKS */
export const fetchBooksThunk = createAsyncThunk(
  "books/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/api/books");
      return res.data;
    } catch {
      return rejectWithValue("Không tải được danh sách sách");
    }
  }
);

/* ADD BOOK */
export const addBookThunk = createAsyncThunk(
  "books/add",
  async (data, { rejectWithValue }) => {
    try {
      const res = await axios.post("/api/books", data);
      return res.data;
    } catch {
      return rejectWithValue("Thêm sách thất bại");
    }
  }
);

/* DELETE BOOK */
export const deleteBookThunk = createAsyncThunk(
  "books/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/books/${id}`);
      return id;
    } catch {
      return rejectWithValue("Không thể xóa sách");
    }
  }
);

/* BORROW BOOK */
export const borrowBookThunk = createAsyncThunk(
  "books/borrow",
  async (bookId, { rejectWithValue }) => {
    try {
      await axios.post("/api/borrow-records", { bookId });
      return bookId;
    } catch {
      return rejectWithValue("Mượn sách thất bại");
    }
  }
);

const booksSlice = createSlice({
  name: "books",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchBooksThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBooksThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchBooksThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // add
      .addCase(addBookThunk.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })

      // delete
      .addCase(deleteBookThunk.fulfilled, (state, action) => {
        state.list = state.list.filter((b) => b.id !== action.payload);
      })

      // borrow
      .addCase(borrowBookThunk.fulfilled, (state, action) => {
        const book = state.list.find((b) => b.id === action.payload);
        if (book) book.status = "borrowed";
      });
  },
});

export default booksSlice.reducer;
