import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/home.jsx";
import Login from "./pages/login.jsx";
import Signup from "./pages/signup.jsx";
import "./styles/globals.css";
import { useState } from "react";
import RefershHandler from "./RefershHandler.jsx";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const PrivateRoute = ({ element }) => {
    return isAuthenticated ? element : <Navigate to="/" />;
  };

  return (
    <>
      <div>
        <RefershHandler setIsAuthenticated={setIsAuthenticated} />
        <Routes>
          <Route path="/home" element={<PrivateRoute element={<Home />} />} />
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
