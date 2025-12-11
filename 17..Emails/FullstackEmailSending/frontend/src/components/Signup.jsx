import { useState } from "react";
import axios from "axios";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("")
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/signup",
        form
      );
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error occurred");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow-md w-96"
      >
        <h2 className="text-2xl font-bold mb-4">Sign Up</h2>
        <input
          name="name"
          onChange={handleChange}
          placeholder="Name"
          className="w-full p-2 mb-3 border rounded"
        />
        <input
          name="email"
          onChange={handleChange}
          placeholder="Email"
          className="w-full p-2 mb-3 border rounded"
        />
        <input
          type="password"
          name="password"
          onChange={handleChange}
          placeholder="Password"
          className="w-full p-2 mb-3 border rounded"
        />
        <button className="w-full bg-blue-500 text-white py-2 rounded">
          Sign Up
        </button>
        {message && <p className="mt-3 text-green-500">{message}</p>}
      </form>
    </div>
  );
}
