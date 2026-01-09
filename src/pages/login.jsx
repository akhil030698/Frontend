import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { loginUser } from "../services/authService";
import { handelError, handelSuccess } from "../utils/utils";
import { ToastContainer } from "react-toastify";
import { jwtDecode } from "jwt-decode";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Initialize Facebook SDK
    const initializeFacebook = () => {
      if (window.FB) {
        window.FB.init({
          appId: import.meta.env.VITE_FACEBOOK_APP_ID,
          cookie: true,
          xfbml: true,
          version: "v18.0",
        });
      }
    };

    // Load Facebook SDK if not already loaded
    if (!window.FB) {
      const script = document.createElement("script");
      script.src = "https://connect.facebook.net/en_US/sdk.js";
      script.async = true;
      script.defer = true;
      script.onload = initializeFacebook;
      document.head.appendChild(script);
    } else {
      initializeFacebook();
    }
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Invalid email format";
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onlogin = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      console.log("email", email, password);
      const data = await loginUser(email, password);
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      handelSuccess("Login Successful");
      setTimeout(() => navigate("/home"), 1000);
    } catch (error) {
      console.log(error);

      handelError(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const decoded = jwtDecode(credentialResponse.credential);
      console.log("Google user:", decoded);

      // Send Google token to your backend
      const backendResponse = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/google-login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: credentialResponse.credential,
            email: decoded.email,
            name: decoded.name,
            googleId: decoded.sub,
          }),
        }
      );

      const data = await backendResponse.json();

      if (backendResponse.ok) {
        localStorage.setItem("authToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        localStorage.setItem("user", JSON.stringify(data.user));
        handelSuccess("Google Login Successful");
        setTimeout(() => navigate("/home"), 1000);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error("Google login error:", error);
      handelError("Google login failed");
    }
  };

  const handleGoogleError = () => {
    console.error("Google login failed");
    handelError("Google login failed");
  };

  // const handleFacebookLogin = () => {
  //   if (window.FB) {
  //     window.FB.init();
  //     window.FB.login(
  //       (response) => {
  //         if (response.authResponse) {
  //           // User logged in successfully
  //           handleFacebookSuccess(response);
  //         } else {
  //           // User cancelled login or did not fully authorize
  //           console.log("User cancelled login or did not fully authorize.");
  //           handelError("Facebook login cancelled");
  //         }
  //       },
  //       { scope: "email,public_profile" }
  //     );
  //   } else {
  //     handelError("Facebook SDK not loaded");
  //   }
  // };

  // const handleFacebookSuccess = async (response) => {
  //   try {
  //     // Get user info from Facebook
  //     window.FB.api("/me", { fields: "name,email,id" }, async (userInfo) => {
  //       console.log("Facebook user:", userInfo);

  //       // Send Facebook data to your backend
  //       const backendResponse = await fetch(
  //         `${import.meta.env.VITE_API_URL}/api/auth/facebook-login`,
  //         {
  //           method: "POST",
  //           headers: {
  //             "Content-Type": "application/json",
  //           },
  //           body: JSON.stringify({
  //             accessToken: response.authResponse.accessToken,
  //             userID: response.authResponse.userID,
  //             email: userInfo.email,
  //             name: userInfo.name,
  //             facebookId: userInfo.id,
  //           }),
  //         }
  //       );

  //       const data = await backendResponse.json();

  //       if (backendResponse.ok) {
  //         localStorage.setItem("authToken", data.accessToken);
  //         localStorage.setItem("refreshToken", data.refreshToken);
  //         localStorage.setItem("user", JSON.stringify(data.user));
  //         handelSuccess("Facebook Login Successful");
  //         setTimeout(() => navigate("/home"), 1000);
  //       } else {
  //         throw new Error(data.message);
  //       }
  //     });
  //   } catch (error) {
  //     console.error("Facebook login error:", error);
  //     handelError("Facebook login failed");
  //   }
  // };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="card bg-gray-200 p-4 rounded-lg shadow-md max-w-1/3 h-2/3 h-max-md w-full">
        <h2 className="text-center text-2xl sm:text-3xl font-bold text-gray-800 mb-6">
          Login
        </h2>
        <div>
          <button
            className="bg-blue-600 text-white w-full py-3 px-4 rounded-lg hover:bg-blue-700 font-medium transition-colors flex items-center justify-center gap-3 shadow-sm py-2 mb-4"
            // onClick={handleFacebookLogin}
          >
            <svg
              className="w-5 h-5 "
              fill="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
            >
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Continue with Facebook
          </button>
          <div className="mb-4">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="outline"
              size="large"
              text="signin_with"
              shape="rectangular"
              width="100%"
            />
          </div>
        </div>
        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-black-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-black">OR</span>
          </div>
        </div>
        <form className="space-y-4" onSubmit={onlogin}>
          <div>
            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors({ ...errors, email: "" });
              }}
              placeholder="Enter email...."
              className={`bg-white border-2 p-2 rounded-md w-full focus:outline-none transition ${
                errors.email
                  ? "border-red-500"
                  : "border-gray-300 focus:border-blue-500"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors({ ...errors, password: "" });
              }}
              placeholder="Enter password..."
              className={`bg-white border-2 p-2 rounded-md w-full focus:outline-none transition ${
                errors.password
                  ? "border-red-500"
                  : "border-gray-300 focus:border-blue-500"
              }`}
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          <div className="w-full flex flex-col items-center justify-center">
            <button
              className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mt-6 font-medium transition-colors disabled:bg-gray-400"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
            <h3 className="mt-4">
              New in this?{" "}
              <Link to="/signup" className="text-blue-500 hover:underline">
                SignUp
              </Link>
            </h3>
          </div>
        </form>
        <ToastContainer />
      </div>
    </div>
  );
};

// Wrap the Login component with GoogleOAuthProvider
const LoginWithGoogle = () => {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <Login />
    </GoogleOAuthProvider>
  );
};

export default LoginWithGoogle;
