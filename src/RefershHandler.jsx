import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function RefershHandler({ setIsAuthenticated }) {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("authToken")) {
      setIsAuthenticated(!!localStorage.getItem("authToken"));
      if (location.pathname === "/" || location.pathname === "/signup") {
        navigate("/home", { replace: true });
      }
    }
  }, [location, navigate, setIsAuthenticated]);

  return <div></div>;
}

export default RefershHandler;
