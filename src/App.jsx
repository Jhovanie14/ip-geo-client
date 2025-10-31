import { useState } from "react";
import "./App.css";
import { Outlet } from "react-router-dom";

function App() {
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      <Outlet />
    </div>
  );
}

export default App;
