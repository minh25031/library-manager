import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <>
      <h1>404 - Không Tìm Thấy Trang</h1>
      <Link to="/">Về trang chủ</Link>
    </>
  );
}
