import { useState } from "react";
import axios from "axios";
// import { API } from "../services/api";
import { Link } from "react-router-dom";

export default function Login() {
  const [data, setData] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`/api/auth/login`, data);
      setMsg(res.data.message);
      localStorage.setItem("token", res.data.token);
    } catch {
      setMsg("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
          Login
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="email"
            placeholder="Email Address"
            onChange={(e) => setData({ ...data, email: e.target.value })}
            className="w-full p-3 border rounded-lg"
          />

          <input
            type="password"
            placeholder="Password"
            onChange={(e) => setData({ ...data, password: e.target.value })}
            className="w-full p-3 border rounded-lg"
          />

          <button className="w-full bg-blue-600 text-white py-3 rounded-lg">
            Login
          </button>
        </form>

        <Link
          to="/forgot-password"
          className="block text-center text-blue-600 mt-4"
        >
          Forgot Password?
        </Link>

        {msg && <p className="text-center mt-4 text-red-600">{msg}</p>}
      </div>
    </div>
  );
}
