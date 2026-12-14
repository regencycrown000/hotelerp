import LoginForm from '../components/LoginForm';
import { BedDouble, Sparkles, ShieldCheck, Clock } from 'lucide-react';

export default function Login() {
  return (
    <div className="min-h-screen bg-white flex">
      {/* LEFT SIDE - Brand & Gradient */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#0a0a1a] overflow-hidden">
        {/* Layered CSS Gradient Background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: [
              'radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.28), transparent 55%)',
              'radial-gradient(circle at 80% 75%, rgba(34, 211, 238, 0.18), transparent 50%)',
              'linear-gradient(135deg, #0a0a1a 0%, #111633 50%, #090d1f 100%)',
            ].join(', '),
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-[#0a0a1a]/40 to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 lg:p-20 w-full h-full">
          <div>
            <div className="flex items-center gap-3 mb-16">
              <div className="h-10 w-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                <BedDouble className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                Luxe<span className="text-indigo-500">PMS</span>
              </span>
            </div>
            
            <h1 className="text-4xl lg:text-5xl font-black text-white leading-[1.1] tracking-tight">
              Elevate your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                guest experience.
              </span>
            </h1>
            <p className="mt-6 text-lg text-slate-300 max-w-md font-medium leading-relaxed">
              The world's most intuitive property management system for luxury hotels, resorts, and boutique stays.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-12">
            <div className="flex flex-col gap-2">
              <Sparkles className="w-6 h-6 text-indigo-400" />
              <h4 className="text-white font-bold">Premium Design</h4>
              <p className="text-sm text-slate-400">Crafted for modern hoteliers.</p>
            </div>
            <div className="flex flex-col gap-2">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
              <h4 className="text-white font-bold">Bank-grade Security</h4>
              <p className="text-sm text-slate-400">Your data is safe with us.</p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-24 xl:px-32 relative bg-[#f8faff]">
        
        {/* Mobile Header (Only visible on small screens) */}
        <div className="flex items-center gap-2 mb-10 lg:hidden">
          <div className="h-10 w-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shrink-0">
            <BedDouble className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900">
            Luxe<span className="text-indigo-600">PMS</span>
          </span>
        </div>

        <div className="w-full max-w-[420px] mx-auto lg:mx-0">
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tight text-slate-900 mb-2">
              Welcome back
            </h2>
            <p className="text-sm font-medium text-slate-500">
              Please enter your credentials to access your workspace.
            </p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-[0_8px_30px_-4px_rgba(0,0,0,0.05)] border border-slate-100">
            <LoginForm />
          </div>
          
          <p className="mt-8 text-center text-xs font-bold text-slate-400 tracking-wide uppercase flex flex-col gap-1">
            <span>© 2026 LuxePMS Technologies.</span>
            <span>Developed and designed by <a href="#" className="text-[#000082] hover:underline">Zaviroq</a></span>
          </p>
        </div>
      </div>
    </div>
  );
}
