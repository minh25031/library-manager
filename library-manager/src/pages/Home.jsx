import { useSelector } from "react-redux";
import { Navigate, Link } from "react-router-dom";

export default function Home() {
  const isAuth = useSelector((state) => state.auth.isAuthenticated);

  if (isAuth) return <Navigate to="/books" />;

  return (
    <>
      <h1>Chào mừng đến với Thư Viện Số</h1>
      <Link to="/login">Đăng nhập</Link> |{" "}
      <Link to="/register">Đăng ký</Link>
    </>
  );
}
