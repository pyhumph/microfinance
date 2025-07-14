import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    // Add your authentication logic here
    setError("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/auth/login",
        {
          email,
          password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (response.data) {
        // Store the token
        localStorage.setItem("token", response.data.token);

        // Store user data
        if (response.data.user) {
          localStorage.setItem("user", JSON.stringify(response.data.user));
        }

        // Redirect to dashboard
        navigate("/dashboard");
      }
    } catch (err) {
      if (err.response) {
        setError(err.response.data.error || "Invalid credentials");
      } else if (err.request) {
        setError("Network error. Please check your connection.");
      } else {
        setError("Something went wrong. Please try again.");
      }
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-gradient-to-r from-gray-50 to-amber-100 relative">
      {/* Logo in top corner */}
      <div className="absolute top-6 left-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-md flex items-center justify-center">
            <span className="text-white text-lg font-bold">H</span>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-black to-gray-600 bg-clip-text text-transparent">
            HookMe
          </span>
        </div>
      </div>

      {/* Main content */}
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-4xl h-[550px] grid grid-cols-2 bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Left Side - Form */}
          <div className="p-8">
            <div className="mb-8">
              <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center mb-4">
                <span className="text-white text-xl">H</span>
              </div>
              <h2 className="text-2xl font-semibold">Welcome Back</h2>
              <p className="text-gray-500 text-md">
                Sign in to your HookMe account
              </p>
            </div>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-md font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="email@hookme.com"
                  disabled={isLoading}
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <label className="block text-md font-medium text-gray-700">
                    Password
                  </label>
                  <button
                    type="button"
                    className="text-sm text-emerald-800"
                    disabled={isLoading}
                  >
                    Forgot?
                  </button>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/signup")}
                className="font-medium text-emerald-800 hover:text-emerald-700"
              >
                Sign up
              </button>
            </p>
          </div>

          {/* Right Side - Marketing */}
          <div className="bg-emerald-800 p-8 text-white bg-gradient-to-r from-orange-400 to-pink-300  flex flex-col justify-between">
            <div className="space-y-6">
              <h2 className="text-4xl font-serif">
                Transform Your Payment Experience
                <br />
                Secure, Fast, and Always Reliable
              </h2>
            </div>

            {/* Add image */}
            <div className="flex justify-center mt-4">
              <img
                src="/assets/chat-conversation.webp"
                alt="Tech Connection"
                className="w-full rounded-lg object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
