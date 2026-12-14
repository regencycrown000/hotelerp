import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useForm } from '../../../hooks/useForm';
import { useAuthStore } from '../../../store/authStore';
import { authService } from '../../../services/authService';
import { useNavigate } from 'react-router-dom';

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { values, errors, handleChange, setFieldError } = useForm({ email: '', password: '' });
  const { loginStart, loginSuccess, loginFailure, isLoading, error: authError } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic Frontend Validation
    if (!values.email) return setFieldError('email', 'Email is required');
    if (!values.password) return setFieldError('password', 'Password is required');

    loginStart();
    try {
      const response = await authService.login(values.email, values.password);
      loginSuccess(response.user, response.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      loginFailure(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {authError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm">
          {authError}
        </div>
      )}

      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1.5">Email Address</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-lg shadow-sm focus:ring-[#000082] focus:border-[#000082] sm:text-sm outline-none transition-colors"
            placeholder="admin@luxepms.com"
          />
        </div>
        {errors.email && <p className="mt-1 text-sm text-rose-500 font-medium">{errors.email}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={values.password}
            onChange={handleChange}
            className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg shadow-sm focus:ring-[#000082] focus:border-[#000082] sm:text-sm outline-none transition-colors"
            placeholder="••••••••"
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-sm text-rose-500 font-medium">{errors.password}</p>}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            className="h-4 w-4 text-[#000082] focus:ring-[#000082] border-slate-300 rounded cursor-pointer"
          />
          <label htmlFor="remember-me" className="ml-2 block text-sm font-medium text-slate-600 cursor-pointer">
            Remember me
          </label>
        </div>
        <div className="text-sm">
          <a href="#" className="font-bold text-[#000082] hover:text-indigo-800 transition-colors">
            Forgot password?
          </a>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg shadow-sm text-sm font-bold text-white bg-[#000082] hover:bg-[#000066] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#000082] disabled:opacity-70 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
      >
        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
      </button>
    </form>
  );
}
