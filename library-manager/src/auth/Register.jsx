import { useState } from "react";
import axios from "../api/axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const navigate = useNavigate();

  const submit = async () => {
    try {
      await axios.post("/api/signup", form);
      alert("Đăng ký thành công");
      navigate("/login");
    } catch {
      alert("Email đã tồn tại");
    }
  };

  return (
    <>
      <h2>Đăng ký</h2>
      <input placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input placeholder="Password" type="password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <input placeholder="Tên" onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <button onClick={submit}>Đăng ký</button>
      <Link to="/login">Đã có tài khoản?</Link>
    </>
  );
}
