import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import ChatImage from "../../assets/chat-nobg.webp";
import { api } from "../lib/utils";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Eye, EyeOff } from "lucide-react";

const SignUp = () => {
  const [step, setStep] = useState(1); // 1: details, 2: code, 3: success
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [token, setToken] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const navigate = useNavigate();
  const [timer, setTimer] = useState(30);
  const timerRef = useRef();

  // Start/reset timer on step 2 or resend
  useEffect(() => {
    if (step === 2) {
      setTimer(30);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [step, token]);

  // Step 1: Register details
  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    
    // Validation
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    
    setIsLoading(true);
    setSuccess(false);
    setResendMsg("");
    try {
      const response = await api.post("/api/auth/signup", {
        email,
        password,
        fullName,
      });
      if (response.data && response.data.token) {
        setToken(response.data.token);
        setStep(2);
      }
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data.message || "Failed to sign up. Please try again.",
        );
      } else if (err.request) {
        setError("Network error. Please check your connection.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify code
  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    setResendMsg("");
    try {
      const response = await api.post("/api/auth/verify-email", {
        email,
        code,
        token,
        password,
        fullName,
      });
      if (response.data && response.data.message) {
        setSuccess(true);
        setStep(3);
        setTimeout(() => navigate("/signin"), 2000);
      }
    } catch (err) {
      if (err.response) {
        setError(
          err.response.data.message || "Verification failed. Try again.",
        );
      } else if (err.request) {
        setError("Network error. Please check your connection.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Resend code
  const handleResend = async () => {
    setError("");
    setResendMsg("");
    setIsLoading(true);
    try {
      const response = await api.post("/api/auth/resend-code", { email });
      if (response.data && response.data.token) {
        setToken(response.data.token);
        setResendMsg("Verification code resent to your email.");
        setTimer(30); // Reset timer
      }
    } catch (err) {
      setError("Failed to resend code. Please try again later.");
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
              <h2 className="text-2xl font-semibold">
                {step === 1
                  ? "Get Started"
                  : step === 2
                    ? "Verify Your Email"
                    : "Success"}
              </h2>
              <p className="text-gray-500 text-md">
                {step === 1 &&
                  "Welcome to Reycan Microfinance - Let's create your account"}
                {step === 2 &&
                  "To complete registration, please verify your account. Enter the 6-digit code sent to your email."}
                {step === 3 &&
                  "Registration successful! Redirecting to sign in..."}
              </p>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
                {error}
              </div>
            )}
            {resendMsg && (
              <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-md">
                {resendMsg}
              </div>
            )}
            {step === 1 && (
              <form onSubmit={handleSignUp} className="space-y-4">
                <div>
                  <label className="block text-md font-medium text-gray-700">
                    Full Name
                  </label>
                  <Input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    disabled={isLoading}
                    required
                  />
                </div>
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
                    required
                  />
                </div>
                <div>
                  <label className="block text-md font-medium text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-md font-medium text-gray-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Signing up..." : "Sign up"}
                </Button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label className="block text-md font-medium text-gray-700">
                    Verification Code
                  </label>
                  <Input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    disabled={isLoading}
                    maxLength={6}
                    required
                  />
                  {timer > 0 && (
                    <p className="text-sm text-gray-500 mt-1">
                      Code expires in {timer} seconds
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={isLoading || timer === 0}>
                  {isLoading ? "Verifying..." : "Verify Code"}
                </Button>
                {timer === 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleResend}
                    className="w-full"
                    disabled={isLoading}
                  >
                    Resend Code
                  </Button>
                )}
              </form>
            )}

            {step === 3 && (
              <div className="flex flex-col items-center justify-center min-h-[150px]">
                <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-md">
                  Registration successful! Redirecting to sign in...
                </div>
                <Button
                  className="w-full mt-2"
                  onClick={() => navigate("/signin")}
                >
                  Go to Sign In
                </Button>
              </div>
            )}
            <p className="mt-4 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Button variant="link" onClick={() => navigate("/signin")}>
                Log in
              </Button>
            </p>
          </div>
          {/* Right Side - Marketing */}
          <div className="hidden md:flex bg-emerald-800 p-8 text-white bg-gradient-to-r from-emerald-800 to-amber-400 flex-col justify-between min-h-[300px]">
            <div className="space-y-6">
              <h2 className="text-4xl font-serif text-center">
                <span className="font-bold">Reycan Microfinance</span>{" "}
                Empowering Communities - Where Financial Growth Begins...
              </h2>
            </div>
            <div className="flex justify-center">
              <img
                src={ChatImage}
                alt="Microfinance Illustration"
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
