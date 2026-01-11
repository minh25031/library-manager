import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../store/authSlice";
import "../styles/Header.css";

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuth = useSelector((state) => state.auth.isAuthenticated);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  if (!isAuth) return null;

  return (
    <header className="header">
      <nav className="navbar">
        <div className="nav-brand">
          <Link to="/books">Thư Viện Số</Link>
        </div>
        <div className="nav-links">
          <Link to="/books">Danh sách sách</Link>
          <button className="btn-logout" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </nav>
    </header>
  );
}
