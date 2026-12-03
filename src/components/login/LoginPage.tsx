import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import { RoleSelector } from './RoleSelector';
import { EventHubLogo } from '../common/EventHubLogo';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  X,
  CheckCircle2,
} from 'lucide-react';

interface LoginPageProps {
  onBackToHome: () => void;
  onLoginSuccess: (role: Role) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onBackToHome,
  onLoginSuccess,
}) => {
  const { loginUser, registerUser, switchUserRole, addToast } = useApp();

  const [selectedRole, setSelectedRole] = useState<Role>('attendee');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Registration toggle
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleRoleChange = (role: Role) => {
    setSelectedRole(role);
    setErrorMessage(null);
  };

  const handleDemoRoleSwitch = (role: Role) => {
    setErrorMessage(null);
    switchUserRole(role);
    onLoginSuccess(role);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Strict Email + Password Validation (min 6 chars)
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await loginUser(cleanEmail, password);
      if (!res.success) {
        setErrorMessage(res.error || 'Invalid email or password. Please try again.');
        return;
      }
      onLoginSuccess(res.role || selectedRole);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const nameVal = regName.trim();
    const emailVal = regEmail.trim();
    const passVal = regPassword;

    if (!nameVal) {
      setErrorMessage('Full name is required. Please enter your name.');
      return;
    }
    if (nameVal.length < 2) {
      setErrorMessage('Full name must be at least 2 characters.');
      return;
    }
    if (!emailVal) {
      setErrorMessage('Email address is required.');
      return;
    }
    if (!emailVal.includes('@') || !emailVal.includes('.')) {
      setErrorMessage('Please enter a valid email address with an "@" and domain extension.');
      return;
    }
    if (!passVal) {
      setErrorMessage('Password is required.');
      return;
    }
    if (passVal.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerUser(nameVal, emailVal, selectedRole, passVal);
      if (res.success) {
        onLoginSuccess(res.role || selectedRole);
      } else {
        setErrorMessage(
          res.error || 'An account with this email address already exists. Please sign in or use another email.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };


  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSent(true);
    addToast('info', 'Recovery Token Generated', `Password reset token dispatched to ${forgotEmail}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F6FF] relative flex flex-col justify-between overflow-x-hidden text-[#0B1230] font-sans selection:bg-[#4F6BED] selection:text-white">
      {/* Background Ambient Glow Orbs */}
      <div className="absolute top-12 left-1/4 w-[480px] h-[480px] bg-[#E0E7FF]/60 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-10 right-1/4 w-[420px] h-[420px] bg-[#F3E8FF]/60 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute top-1/2 right-12 w-[300px] h-[300px] bg-[#EDE9FE]/50 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Top Bar */}
      <div className="w-full max-w-7xl mx-auto px-6 py-6 z-10 flex items-center justify-end">
        <div className="hidden sm:flex items-center gap-2 text-xs text-[#8C827A]">
          <span className="font-medium text-[#78716C]">Secure Portal</span>
        </div>
      </div>

      {/* Center Login Card Container */}
      <div className="w-full max-w-md sm:max-w-[480px] mx-auto px-4 py-6 z-10 my-auto">
        <div className="bg-white rounded-[26px] border border-indigo-100/80 shadow-[0_20px_50px_rgba(79,107,237,0.08)] p-7 sm:p-9 space-y-6">
          {/* 4. BRANDING: Logo & App Title */}
          <div className="flex flex-col items-center text-center space-y-2">
            <EventHubLogo size="md" />

            <div className="space-y-0.5">
              <h1 className="text-2xl sm:text-[26px] font-bold text-[#0B1230] tracking-tight">
                EventHub
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">
                Online Event Management System
              </p>
            </div>
          </div>

          {/* 5. WELCOME MESSAGE */}
          <div className="text-center space-y-1 pt-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0B1230] tracking-tight">
              {isRegisterMode ? 'Create an Account' : 'Welcome Back'}
            </h2>
            <p className="text-xs text-slate-500">
              {isRegisterMode
                ? 'Join EventHub to manage, host, or attend events'
                : 'Sign in to continue to your account'}
            </p>
          </div>

          {/* Role Bar: Only on registration page */}
          {isRegisterMode && (
            <RoleSelector
              selectedRole={selectedRole}
              onSelectRole={handleRoleChange}
              mode="register"
            />
          )}

          {/* Error Alert Display */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D946EF]" />
              <div className="flex-1 leading-relaxed font-medium">{errorMessage}</div>
            </div>
          )}

          {/* Form */}
          {!isRegisterMode ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4 pt-1">
              {/* 7. EMAIL FIELD */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full text-sm pl-10 pr-3.5 py-3 bg-[#F5F6FF] rounded-xl border border-transparent focus:border-[#4F6BED] focus:bg-white focus:ring-2 focus:ring-[#D946EF]/20 focus:outline-none transition-all duration-200 text-[#0B1230] placeholder-slate-400"
                  />
                </div>
              </div>

              {/* 8. PASSWORD FIELD */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setForgotSent(false);
                      setForgotModalOpen(true);
                    }}
                    className="text-xs font-medium text-[#4F6BED] hover:text-[#D946EF] transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password (min. 6 characters)"
                    className="w-full text-sm pl-10 pr-10 py-3 bg-[#F5F6FF] rounded-xl border border-transparent focus:border-[#4F6BED] focus:bg-white focus:ring-2 focus:ring-[#D946EF]/20 focus:outline-none transition-all duration-200 text-[#0B1230] placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">Minimum 6 characters required.</p>
              </div>

              {/* 9. REMEMBER ME */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-md border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED] cursor-pointer"
                  />
                  <span className="text-xs text-slate-600">Remember me for 30 days</span>
                </label>
              </div>

              {/* 10. LOGIN BUTTON */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-[50px] bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-sm font-semibold rounded-xl shadow-[0_4px_16px_rgba(79,107,237,0.30)] hover:shadow-[0_6px_20px_rgba(79,107,237,0.38)] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:pointer-events-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Login</span>
                )}
              </button>

            </form>
          ) : (
            /* Registration Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full text-sm px-3.5 py-3 bg-[#F5F6FF] rounded-xl border border-transparent focus:border-[#4F6BED] focus:bg-white focus:ring-2 focus:ring-[#D946EF]/20 focus:outline-none transition-all duration-200 text-[#0B1230]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="alex@domain.com"
                  className="w-full text-sm px-3.5 py-3 bg-[#F5F6FF] rounded-xl border border-transparent focus:border-[#4F6BED] focus:bg-white focus:ring-2 focus:ring-[#D946EF]/20 focus:outline-none transition-all duration-200 text-[#0B1230]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  placeholder="Create a password (min. 6 characters)"
                  className="w-full text-sm px-3.5 py-3 bg-[#F5F6FF] rounded-xl border border-transparent focus:border-[#4F6BED] focus:bg-white focus:ring-2 focus:ring-[#D946EF]/20 focus:outline-none transition-all duration-200 text-[#0B1230]"
                />
                <p className="text-[11px] text-slate-400">Must be at least 6 characters.</p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-[50px] bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-sm font-semibold rounded-xl shadow-[0_4px_16px_rgba(79,107,237,0.30)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registering...</span>
                  </>
                ) : (
                  <span>
                    Create Account as {selectedRole === 'admin' ? 'Admin' : selectedRole === 'organizer' ? 'Organizer' : 'Attendee'}
                  </span>
                )}
              </button>
            </form>
          )}

          {/* 13. REGISTER SECTION */}
          <div className="text-center pt-2">
            {!isRegisterMode ? (
              <p className="text-xs text-slate-600">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(true);
                    setErrorMessage(null);
                  }}
                  className="font-semibold text-[#4F6BED] hover:text-[#D946EF] transition-colors cursor-pointer"
                >
                  Register
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(false);
                    setErrorMessage(null);
                  }}
                  className="font-semibold text-[#4F6BED] hover:text-[#D946EF] transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Quick Demo Role Switcher — Clearly labeled as Demo Preview Mode */}
        <div className="mt-4 p-3.5 bg-white/85 backdrop-blur-xs rounded-2xl border border-indigo-100 shadow-2xs text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#B54723]/30 text-[#B54723] text-[10px] font-bold uppercase tracking-wider">
              Demo Preview Mode
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              Quick Demo Role Switcher
            </span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleDemoRoleSwitch('admin')}
              className="px-3 py-1.5 bg-white hover:bg-[#FAF7F2] hover:border-[#B54723] hover:text-[#B54723] rounded-full border border-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => handleDemoRoleSwitch('organizer')}
              className="px-3 py-1.5 bg-white hover:bg-[#FAF7F2] hover:border-[#B54723] hover:text-[#B54723] rounded-full border border-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Organizer
            </button>
            <button
              type="button"
              onClick={() => handleDemoRoleSwitch('attendee')}
              className="px-3 py-1.5 bg-white hover:bg-[#FAF7F2] hover:border-[#B54723] hover:text-[#B54723] rounded-full border border-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Attendee
            </button>
          </div>
          <p className="text-[10px] text-slate-400">
            Standard login above requires registered Email &amp; Password (min. 6 characters).
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-7xl mx-auto px-6 py-4 z-10 text-center text-xs text-slate-400">
        <p>© 2026 EventHub. Secure Role-Based Authentication System.</p>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-indigo-100 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0B1230]">Reset Password</h3>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="p-1 text-slate-400 hover:text-[#0B1230] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {forgotSent ? (
              <div className="text-center py-4 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-[#0B1230]">Check Your Email</div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  We sent a recovery token link to <strong className="text-[#0B1230]">{forgotEmail}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="mt-2 w-full py-2.5 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white text-xs font-semibold rounded-xl"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enter your registered email address and we'll send you a password recovery link.
                </p>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Your Email</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={e => setForgotEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full text-xs px-3 py-2.5 bg-[#F5F6FF] rounded-xl border border-transparent focus:border-[#4F6BED] focus:bg-white focus:ring-2 focus:ring-[#D946EF]/20 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-[#0B1230]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white text-xs font-semibold rounded-xl shadow-xs"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
