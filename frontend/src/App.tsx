import { BrowserRouter, Routes, Route } from "react-router";
import Dashboard from "./pages/Dashboard";

import Auth from "./pages/Auth";

export function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/" element={<Dashboard />} />
    </Routes>
  </BrowserRouter>
  );
}

export default App;
