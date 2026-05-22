import React, { useState } from "react";
import { Leaf } from "lucide-react";

interface SignInScreenProps {
  onBack: () => void;
  onSignInSuccess: (email: string) => void;
}

export function SignInScreen({ onBack, onSignInSuccess }: SignInScreenProps) {
  const [email, setEmail] = useState("you@example.com");
  const [password, setPassword] = useState("password");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }
    // Grant access mock style
    onSignInSuccess(email);
  };

  return (
    <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-[480px] min-h-screen px-6 py-12 text-center animate-fade-in">
      {/* Top Logo */}
      <div className="mb-6 w-14 h-14 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center shadow-md">
        <Leaf className="w-7 h-7 text-primary" />
      </div>

      {/* Title */}
      <h2 className="text-3xl font-bold text-on-surface mb-2 tracking-tight">
        Welcome back.
      </h2>
      <p className="text-base text-on-surface-variant mb-8 font-medium">
        Your calm space is ready. Take your time.
      </p>

      {/* Glass form box */}
      <div className="w-full glass-card rounded-[32px] p-8 text-left mb-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-error-container/40 border border-error/20 text-error text-sm text-center">
              {errorMessage}
            </div>
          )}

          {/* Email input */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-on-surface-variant tracking-wide">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-14 px-4 rounded-2xl bg-surface-lowest border border-outline-variant text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all font-medium"
            />
          </div>

          {/* Password input */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-on-surface-variant tracking-wide">
                Password
              </label>
              <button
                type="button"
                onClick={() => alert("Keep it simple! Any mock password works to log in.")}
                className="text-sm font-semibold text-primary hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-14 px-4 rounded-2xl bg-surface-lowest border border-outline-variant text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-all font-medium"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full h-14 mt-2 rounded-2xl bg-primary text-on-primary font-bold hover:bg-primary-container transition-all active:scale-[0.98] cursor-pointer shadow-lg flex items-center justify-center"
          >
            Sign In
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-5 items-center my-2">
          <div className="flex-grow border-t border-outline-variant/30"></div>
          <span className="flex-shrink mx-4 text-xs font-bold text-on-surface-variant/40 uppercase tracking-widest">
            or
          </span>
          <div className="flex-grow border-t border-outline-variant/30"></div>
        </div>

        {/* Google sign-in */}
        <button
          onClick={() => onSignInSuccess("google-user@domain.com")}
          className="w-full h-14 rounded-2xl border border-outline-variant hover:bg-surface-container-high/40 text-on-surface font-semibold flex items-center justify-center gap-3 transition-all cursor-pointer"
        >
          {/* Flat vector Google icon */}
          <svg className="h-5 w-5" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22-.03-.63z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              fill="#EA4335"
            />
          </svg>
          <span>Continue with Google</span>
        </button>
      </div>

      {/* Back button */}
      <button
        onClick={onBack}
        className="text-sm font-semibold text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
      >
        Go back to intro screen
      </button>
    </div>
  );
}
