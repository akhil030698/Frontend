import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { signupUser } from "../services/authService";
import { handelError, handelSuccess } from "../utils/utils";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleNameChange = (e) => {
    setName(e.target.value);
  };
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  const validateForm = () => {
    const newErrors = {};

    // Name validation - letters, spaces, and hyphens only, 2-50 characters
    if (!name) newErrors.name = "Name is required";
    else if (!/^[a-zA-Z\s\-']{2,50}$/.test(name))
      newErrors.name =
        "Name must be 2-50 characters (letters, spaces, hyphens, apostrophes only)";

    // Email validation
    if (!email) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Invalid email format";

    // Password validation
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const Signup = async (e) => {
    e.preventDefault();
    const data = { name, email, password };
    console.log("data: ", data);

    if (!validateForm()) return;

    setLoading(true);
    try {
      const data = await signupUser(name, email, password);
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      handelSuccess("Login Successful");
      setTimeout(() => navigate("/home"), 1000);
    } catch (error) {
      handelError(error.message || "SgnUp failed");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="card">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6">
          Sign Up
        </h2>
        <form className="space-y-4" onSubmit={Signup}>
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name:
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={name}
              onChange={handleNameChange}
              placeholder="Enter Name..."
              className="border-2 border-gray-300 p-2 rounded-md w-full focus:outline-none focus:border-blue-500"
            />
          </div>
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email:
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="Enter email...."
              className="border-2 border-gray-300 p-2 rounded-md w-full focus:outline-none focus:border-blue-500"
            />
          </div>
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password:
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="Enter password..."
              className="border-2 border-gray-300 p-2 rounded-md w-full focus:outline-none focus:border-blue-500"
            />
          </div>
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
          )}
          <div className="w-full flex flex-col items-center justify-center">
            <button
              className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mt-6 font-medium transition-colors"
              type="submit"
            >
              {loading ? "Sign in..." : "Sign Up"}
            </button>
            <h3>
              Already have a account?{" "}
              <Link to="/" className="text-blue-500">
                login
              </Link>
            </h3>
            <ToastContainer />
          </div>
        </form>
      </div>
    </div>
  );
};
export default Signup;
