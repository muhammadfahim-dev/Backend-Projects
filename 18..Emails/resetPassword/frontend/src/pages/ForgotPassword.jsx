import { useState } from "react";
import axios from "axios";
// import { API } from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`/api/auth/forgot-password`, { email });
      setMsg(res.data.message);
    } catch {
      setMsg("Failed to send reset email");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-md shadow-lg rounded-xl p-8">
        <h1 className="text-3xl text-center text-blue-600 font-bold mb-6">
          Forgot Password
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="email"
            placeholder="Enter your email..."
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded-lg"
          />

          <button className="w-full bg-blue-600 text-white py-3 rounded-lg">
            Send Reset Link
          </button>
        </form>

        {msg && <p className="text-center mt-4 text-green-600">{msg}</p>}
      </div>
    </div>
  );
}
