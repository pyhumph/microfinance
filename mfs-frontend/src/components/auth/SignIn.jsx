import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/utils";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState("");
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    setUnverified(false);
    setIsLoading(true);
    try {
      const response = await api.post("/api/auth/login", {
        email,
        password,
      });
      if (response.data) {
        localStorage.setItem("token", response.data.token);
        if (response.data.user) {
          localStorage.setItem("user", JSON.stringify(response.data.user));
        }
        navigate("/dashboard");
      }
    } catch (err) {
      if (err.response) {
        if (
          err.response.status === 403 &&
          err.response.data.message?.includes("verify")
        ) {
          setUnverified(true);
          setError(err.response.data.message);
        } else {
          setError(err.response.data.message || "Invalid credentials");
        }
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
    <div className="min-h-screen w-screen bg-gradient-to-r from-gray-50 to-amber-100 flex flex-col items-center justify-center p-2">
      {/* Logo in top corner */}
      <div className="absolute top-4 left-4 z-10">
        <div className="flex items-center gap-2">
          {/* <div className="w-8 h-8 bg-emerald-800 rounded-md flex items-center justify-center"> */}
          {/*   <span className="text-white text-lg font-bold">R</span> */}
          {/* </div> */}
          {/* <span className="text-xl font-bold bg-gradient-to-r from-emerald-800 to-amber-600 bg-clip-text text-transparent"> */}
          {/*   Reycan Microfinance */}
          {/* </span> */}
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center w-full max-w-4xl min-h-[90vh]">
        <div className="w-full grid grid-cols-1 md:grid-cols-2 bg-white rounded-lg shadow-lg overflow-hidden max-h-[700px]">
          {/* Left Side - Form */}
          <div className="p-6 md:p-8 flex flex-col justify-center h-full overflow-y-auto max-h-[700px] w-full">
            <div className="mb-6">
              <div className="w-10 h-10 bg-emerald-800 rounded-lg flex items-center justify-center mb-4">
                <span className="text-white text-lg font-bold">R</span>
              </div>
              <h2 className="text-2xl font-semibold">Welcome Back</h2>
              <p className="text-gray-500 text-md">
                Sign in to your Reycan Microfinance account
              </p>
            </div>
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-md font-medium text-gray-700">
                  Email
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@reycanmicrofinance.com"
                  disabled={isLoading}
                />
              </div>
              <div>
                <div className="flex justify-between">
                  <label className="block text-md font-medium text-gray-700">
                    Password
                  </label>
                  <Button type="button" variant="link" disabled={isLoading}>
                    Forgot?
                  </Button>
                </div>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              {unverified && (
                <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md">
                  Your email is not verified. Please check your inbox for a
                  verification link.
                  <br />
                  <Button className="mt-2" disabled>
                    Resend Verification Email (coming soon)
                  </Button>
                </div>
              )}
              {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
                  {error}
                  {error.toLowerCase().includes("invalid credentials") && (
                    <div className="mt-2">
                      <span>Don't have an account?</span>
                      <Button
                        variant="link"
                        onClick={() => navigate("/signup")}
                        className="ml-2"
                      >
                        Sign up
                      </Button>
                    </div>
                  )}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Button variant="link" onClick={() => navigate("/signup")}>
                Sign up
              </Button>
            </p>
          </div>
          {/* Right Side - Marketing */}
          <div className="hidden md:flex bg-emerald-800 p-8 text-white bg-gradient-to-r from-emerald-800 to-amber-400 flex-col justify-between min-h-[300px]">
            <div className="space-y-6">
              <h2 className="text-4xl font-serif">
                Empowering Your Financial Future
                <br />
                Secure, Fast, and Always Reliable
              </h2>
            </div>
            <div className="flex justify-center mt-4">
              <img
                src="/assets/chat-conversation.webp"
                alt="Microfinance Illustration"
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
