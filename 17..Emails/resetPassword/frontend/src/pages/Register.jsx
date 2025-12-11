import { useState } from "react";
import axios from "axios";
// import { API } from "../services/api";

export default function Register() {
  const [data, setData] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`/api/auth/register`, data);
      setMsg(res.data.message);
    } catch (err) {
      setMsg("Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
          Create Account
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="text"
            placeholder="Full Name"
            onChange={(e) => setData({ ...data, name: e.target.value })}
            className="w-full p-3 border rounded-lg"
          />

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

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg"
          >
            Register
          </button>
        </form>

        {msg && <p className="text-center text-green-600 mt-4">{msg}</p>}
      </div>
    </div>
  );
}
