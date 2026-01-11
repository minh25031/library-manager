import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBookDetailThunk,
  fetchBorrowHistoryThunk,
  updateCategoryThunk,
  borrowFromDetailThunk,
  clearBookDetail,
} from "../store/bookDetailSlice";

export default function BookDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { book, history, loading, error } = useSelector(
    (state) => state.bookDetail
  );
  const [category, setCategory] = useState("");

  useEffect(() => {
    dispatch(fetchBookDetailThunk(id));
    dispatch(fetchBorrowHistoryThunk(id));
    return () => dispatch(clearBookDetail());
  }, [id]);

  useEffect(() => {
    if (book) setCategory(book.category);
  }, [book]);

  if (loading) return <p>Đang tải...</p>;
  if (error) return <p>{error}</p>;
  if (!book) return null;

  return (
    <div>
      <h2>Chi tiết sách</h2>
      <p><b>ID:</b> {book.id}</p>
      <p><b>Tiêu đề:</b> {book.title}</p>
      <p><b>Tác giả:</b> {book.author}</p>

      <label>Danh mục:</label>
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="programming">Lập trình</option>
        <option value="literature">Văn học</option>
        <option value="science">Khoa học</option>
      </select>
      <button
        onClick={() => dispatch(updateCategoryThunk({ id, category }))}
      >
        Cập nhật
      </button>

      <p><b>ISBN:</b> {book.isbn}</p>
      <p><b>Năm XB:</b> {book.publishedYear}</p>
      <p><b>Trạng thái:</b> {book.status}</p>
      <p><b>Ngày thêm:</b> {book.createdAt}</p>

      {book.status === "available" && (
        <button onClick={() => dispatch(borrowFromDetailThunk(book.id))}>
          Mượn sách
        </button>
      )}

      <h3>Lịch sử mượn</h3>
      <ul>
        {history.map((r) => (
          <li key={r.id}>
            {r.userEmail} – {r.status}
          </li>
        ))}
      </ul>

      <Link to="/books">⬅ Quay lại</Link>
    </div>
  );
}
