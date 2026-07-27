import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, UserPlus, Eye, EyeOff, AlertCircle } from 'lucide-react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import AuthContext from '../../context/AuthContext.jsx';

/**
 * Registration Form UI connected to Phase 2 onboarding and validation services.
 */
const RegisterForm = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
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
      await register({ fullName, username, email, password });
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to register account. Please try again.');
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
              <span>Registration Error</span>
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
        label="Full Name"
        type="text"
        placeholder="e.g. Alex Rivera"
        icon={User}
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
        disabled={isSubmitting}
      />

      <Input
        label="Username"
        type="text"
        placeholder="e.g. arivera (alphanumeric & underscores)"
        icon={User}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
        disabled={isSubmitting}
      />

      <Input
        label="Email Address"
        type="email"
        placeholder="alex@example.com"
        icon={Mail}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={isSubmitting}
      />

      <div className="relative">
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="At least 8 characters"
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

      <Button type="submit" variant="primary" className="w-full py-2.5 flex items-center justify-center gap-2" disabled={isSubmitting}>
        {isSubmitting ? (
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <UserPlus className="w-4 h-4" />
            <span>Create ConnectSphere Account</span>
          </>
        )}
      </Button>
    </form>
  );
};

export default RegisterForm;
