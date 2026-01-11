import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBooksThunk,
  addBookThunk,
  deleteBookThunk,
  borrowBookThunk,
} from "../store/booksSlice";
import { Link } from "react-router-dom";

export default function Books() {
  const dispatch = useDispatch();
  const { list, loading, error } = useSelector((state) => state.books);

  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");

  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "programming",
    isbn: "",
    publishedYear: "",
  });

  useEffect(() => {
    dispatch(fetchBooksThunk());
  }, []);

  const filtered = list.filter((b) => {
    return (
      (status === "all" || b.status === status) &&
      (category === "all" || b.category === category)
    );
  });

  const submit = () => {
    dispatch(addBookThunk(form));
  };

  if (loading) return <p>Đang tải...</p>;
  if (error) return <p>{error}</p>;

  return (
    <>
      <h2>Danh sách sách</h2>

      {/* ADD BOOK */}
      <input placeholder="Tiêu đề" onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <input placeholder="Tác giả" onChange={(e) => setForm({ ...form, author: e.target.value })} />
      <select onChange={(e) => setForm({ ...form, category: e.target.value })}>
        <option value="programming">Lập trình</option>
        <option value="literature">Văn học</option>
        <option value="science">Khoa học</option>
      </select>
      <button onClick={submit}>Thêm sách</button>

      {/* FILTER */}
      <hr />
      <select onChange={(e) => setStatus(e.target.value)}>
        <option value="all">Tất cả</option>
        <option value="available">Có sẵn</option>
        <option value="borrowed">Đã mượn</option>
      </select>

      <select onChange={(e) => setCategory(e.target.value)}>
        <option value="all">Tất cả</option>
        <option value="programming">Lập trình</option>
        <option value="literature">Văn học</option>
        <option value="science">Khoa học</option>
      </select>

      {/* LIST */}
      <ul>
        {filtered.map((b) => (
          <li key={b.id}>
            <Link to={`/book/${b.id}`}>{b.title}</Link> – {b.status}
            {b.status === "available" && (
              <>
                <button onClick={() => dispatch(borrowBookThunk(b.id))}>
                  Mượn
                </button>
                <button onClick={() => dispatch(deleteBookThunk(b.id))}>
                  Xóa
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
