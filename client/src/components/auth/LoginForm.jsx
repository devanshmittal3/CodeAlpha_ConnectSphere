import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, LogIn, Eye, EyeOff, AlertCircle } from 'lucide-react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import AuthContext from '../../context/AuthContext.jsx';

/**
 * Login Form UI connected to Phase 2 authentication service with error code handling.
 */
const LoginForm = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorCode, setErrorCode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setErrorCode('');
    setIsSubmitting(true);

    try {
      await login({ emailOrUsername, password });
      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to sign in. Please try again.');
      setErrorCode(err?.code || 'ERROR');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 flex items-start gap-3 text-rose-700 dark:text-rose-300 animate-fadeIn">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-500" />
          <div className="flex-1 text-sm">
            <div className="flex items-center justify-between gap-2 font-semibold">
              <span>Authentication Error</span>
              {errorCode && (
                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200">
                  {errorCode}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs opacity-90">{errorMsg}</p>
          </div>
        </div>
      )}

      <Input
        label="Email or Username"
        type="text"
        placeholder="Enter your email or username"
        icon={Mail}
        value={emailOrUsername}
        onChange={(e) => setEmailOrUsername(e.target.value)}
        required
        disabled={isSubmitting}
      />

      <div className="relative">
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={isSubmitting}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3.5 top-[38px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          tabIndex="-1"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex items-center justify-between text-xs">
        <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
          <input type="checkbox" className="rounded text-brand-500 focus:ring-brand-500" />
          <span>Remember me</span>
        </label>
        <a href="#forgot" className="font-semibold text-brand-500 hover:underline">Forgot password?</a>
      </div>

      <Button type="submit" variant="primary" className="w-full py-2.5 flex items-center justify-center gap-2" disabled={isSubmitting}>
        {isSubmitting ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <LogIn className="w-4 h-4" />
            <span>Sign In to ConnectSphere</span>
          </>
        )}
      </Button>
    </form>
  );
};

export default LoginForm;
