import React from 'react';
import { Link } from 'react-router-dom';
import { Share2, ShieldCheck } from 'lucide-react';
import RegisterForm from '../components/auth/RegisterForm.jsx';
import Card from '../components/common/Card.jsx';

/**
 * Authentication Registration page view.
 */
const Register = () => {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center py-8 px-4 animate-fadeIn">
      <div className="w-full max-w-md space-y-6 text-center">
        {/* Logo Banner */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold text-sm mb-2">
          <Share2 className="w-4 h-4" />
          <span>Join ConnectSphere</span>
        </div>

        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Create an Account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Experience the next generation of developer-focused social networking.
          </p>
        </div>

        <Card className="text-left shadow-lg">
          <RegisterForm />
        </Card>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-500 hover:underline">
            Sign in here
          </Link>
        </p>

        <div className="pt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Enterprise grade security & privacy protection</span>
        </div>
      </div>
    </div>
  );
};

export default Register;
