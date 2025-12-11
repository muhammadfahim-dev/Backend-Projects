import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Signup from "./components/Signup";
import Verify from "./components/Verify";

function App() {
  return (
    <Router>
      <Routes>
        <Route  path="/" element={<Signup />} />
        <Route  path="/signup" element={<Signup />} />
        <Route path="/verify/:token" element={<Verify />} />
      </Routes>
    </Router>
  );
}

export default App;
