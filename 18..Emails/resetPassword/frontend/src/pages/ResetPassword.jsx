import { useState, useEffect } from "react";
import axios from "axios";
// import { API } from "../services/api";
import { useParams } from "react-router-dom";

export default function ResetPassword() {
  const { token } = useParams();
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    axios
      .get(`/api/auth/verify-reset/${token}`)
      .then(() => setValid(true))
      .catch(() => setMsg("Invalid or expired token"));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`/api/auth/reset-password/${token}`, {
        password,
      });
      setMsg(res.data.message);
    } catch {
      setMsg("Failed to reset password");
    }
  };

  if (!valid)
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100 p-4">
        <h2 className="text-xl text-red-600">{msg}</h2>
      </div>
    );

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-md shadow-lg rounded-xl p-8">
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
          Reset Password
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="password"
            placeholder="New Password"
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border rounded-lg"
          />

          <button className="w-full bg-blue-600 text-white py-3 rounded-lg">
            Reset Password
          </button>
        </form>

        {msg && <p className="text-center text-green-600 mt-4">{msg}</p>}
      </div>
    </div>
  );
}
