import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function Verify() {
  const { token } = useParams();
  const [message, setMessage] = useState("Verifying...");

  useEffect(() => {
    setMessage("");
    axios
      .get(`http://localhost:5000/api/auth/verify/${token}`)
      .then((res) => setMessage(res.data.message))
      .catch((err) => setMessage(err.response?.data.message || "Verification failed"));
  }, [token]);

  return (
    <div className="flex items-center justify-center h-screen">
      <h2 className="text-2xl font-bold">{message}</h2>
    </div>
  );
}
