import React from "react";
import { Navigate, useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const logout = () => {
    alert("Logout Successful");
    console.log("User logged out");
    localStorage.setItem("authToken", "");
    localStorage.setItem("user", "");
    setTimeout(() => navigate("/"), 1000);
  };
  return (
    <div className="">
      <h1 className="text-3xl font-bold underline">Home Page</h1>
      <button
        className="w-50 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mt-6 font-medium transition-colors disabled:bg-gray-400"
        onClick={logout}
      >
        logout
      </button>
    </div>
  );
};
export default Home;
