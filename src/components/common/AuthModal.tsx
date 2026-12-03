import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import { X, KeyRound, Mail, User as UserIcon, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'signup' | 'reset';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'login',
}) => {
  const { loginUser, registerUser, switchUserRole, addToast } = useApp();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(defaultMode);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role>('attendee');
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanEmail = email.trim();

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password is required and must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginUser(cleanEmail, password);
      if (res.success) {
        setPassword('');
        onClose();
      } else {
        setErrorMsg(res.error || 'Invalid email or password.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoRoleSwitch = (role: Role) => {
    setErrorMsg(null);
    switchUserRole(role);
    onClose();
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Full name must be at least 2 characters.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await registerUser(cleanName, cleanEmail, selectedRole, password);
      if (res.success) {
        setPassword('');
        onClose();
      } else {
        setErrorMsg(res.error || 'Unable to register this account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      addToast('error', 'Email Required', 'Please provide your account email for password reset.');
      return;
    }
    setResetSent(true);
    addToast(
      'success',
      'Password Reset Dispatched',
      `A secure reset link has been dispatched to ${email} (valid for 15 minutes).`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {mode === 'login' && 'Account Login'}
              {mode === 'signup' && 'Create Account'}
              {mode === 'reset' && 'Reset Password'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === 'login' && 'Access your role-based dashboard'}
              {mode === 'signup' && 'Register as Attendee, Organizer, or Admin'}
              {mode === 'reset' && 'Enter your email to receive a recovery token'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode selector */}
        <div className="flex border-b border-slate-100 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setResetSent(false); setErrorMsg(null); }}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setResetSent(false); setErrorMsg(null); }}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
              mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => { setMode('reset'); setResetSent(false); setErrorMsg(null); }}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
              mode === 'reset' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Forgot Password
          </button>
        </div>

        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span className="font-medium leading-relaxed">{errorMsg}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@organization.com"
                    className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setMode('reset')}
                    className="text-xs text-indigo-600 hover:text-indigo-800"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Sign In to Dashboard</span>
                )}
              </button>

              {/* Quick Demo Role Switcher — Demo Preview Mode */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Quick Demo Role Switcher
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#B54723]/30 text-[#B54723] text-[10px] font-bold uppercase tracking-wider">
                    Demo Preview Mode
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoRoleSwitch('admin')}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-full text-center hover:border-[#B54723] hover:text-[#B54723] hover:bg-[#FAF7F2] transition-colors text-xs font-semibold text-slate-700 bg-slate-50/50 cursor-pointer"
                  >
                    Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoRoleSwitch('organizer')}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-full text-center hover:border-[#B54723] hover:text-[#B54723] hover:bg-[#FAF7F2] transition-colors text-xs font-semibold text-slate-700 bg-slate-50/50 cursor-pointer"
                  >
                    Organizer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoRoleSwitch('attendee')}
                    className="px-2.5 py-1.5 border border-slate-200 rounded-full text-center hover:border-[#B54723] hover:text-[#B54723] hover:bg-[#FAF7F2] transition-colors text-xs font-semibold text-slate-700 bg-slate-50/50 cursor-pointer"
                  >
                    Attendee
                  </button>
                </div>
              </div>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="jane@company.com"
                    className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account Role (Who is Registering)
                </label>
                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                    {(['admin', 'organizer', 'attendee'] as Role[]).map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setSelectedRole(role)}
                      className={`p-2 border text-xs font-semibold rounded-lg text-center capitalize transition-colors cursor-pointer ${
                        selectedRole === role
                          ? 'bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white shadow-xs'
                          : 'border-transparent text-slate-700 hover:bg-white/80'
                      }`}
                    >
                      {role === 'admin' ? 'Admin' : role === 'organizer' ? 'Organizer' : 'Attendee'}
                    </button>
                  ))}
                </div>
                <div className="mt-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] flex items-center justify-between">
                  <span className="text-slate-500 font-medium">This shows who is registering:</span>
                  <span className="font-bold text-[#4F6BED] capitalize">
                    {selectedRole === 'admin' ? 'Admin' : selectedRole === 'organizer' ? 'Organizer' : 'Attendee'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED] text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <div className="space-y-4">
              {resetSent ? (
                <div className="text-center py-4 space-y-2">
                  <div className="inline-flex p-3 bg-emerald-50 text-emerald-600 rounded-full">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900">Check Your Inbox</h4>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
                    We sent instructions and a temporary reset token to <strong className="text-slate-900">{email}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="mt-3 inline-block text-xs font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    Return to Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Registered email</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-900"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Requirement AUTH-3: Password recovery is simulated. An active token link will be generated for your email.
                  </p>

                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Send Recovery Email
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
