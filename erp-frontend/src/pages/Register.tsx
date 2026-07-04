import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Building2, User, Mail, Phone, Lock, ArrowRight, Loader2, CheckCircle2, Globe, ShieldCheck } from "lucide-react";
import logo from "@/assets/logo_(2).png";

export default function Register() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    business_name: "",
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: ""
  });
  const [passwordsMatch, setPasswordsMatch] = useState<boolean | null>(null);

  // Handle Input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Check password match in real-time
  useEffect(() => {
    if (formData.password_confirmation.length > 0) {
      setPasswordsMatch(formData.password === formData.password_confirmation);
    } else {
      setPasswordsMatch(null);
    }
  }, [formData.password, formData.password_confirmation]);

  // Generate dynamic subdomain preview
  const generateSubdomain = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]/g, '');
  };

  const subdomainPreview = generateSubdomain(formData.business_name);

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.password_confirmation) {
      return toast.error("Passwords do not match!");
    }

    setIsLoading(true);
    try {
      // Change this endpoint according to your Laravel SaaS registration API
      const res = await axios.post("http://erp-backend.test/api/register-tenant", {
        ...formData,
        domain: subdomainPreview
      });

      if (res.data.success) {
        toast.success("Account created successfully! Redirecting to your dashboard...");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex bg-white font-sans">
      
      {/* LEFT SIDE: Marketing / Branding Panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-[#0b1120] p-8 relative overflow-hidden">
        {/* Abstract Background Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/20 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-sky-500/20 blur-[100px] rounded-full -translate-x-1/3 translate-y-1/3"></div>
        
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3 mb-20 group">
            <div className="bg-white p-2 rounded-xl shadow-lg transition-transform group-hover:scale-105">
               <img src={logo} alt="Logo" className="h-8 w-auto object-contain" />
            </div>
            <span className="text-2xl font-black text-white tracking-tight">ERP<span className="text-indigo-500">Core</span></span>
          </Link>

          <h1 className="text-[40px] leading-[1.15] font-black text-white mb-6">
            Start your 14-day <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-sky-400">free trial</span> today.
          </h1>
          <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-md">
            Join hundreds of businesses managing their sales, inventory, and accounts in one unified cloud platform.
          </p>
        </div>

        <div className="relative z-10 space-y-6 bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-sm">
          <div className="flex items-center gap-4 text-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
               <CheckCircle2 className="text-emerald-400" size={18} />
            </div>
            <span className="font-semibold">No credit card required</span>
          </div>
          <div className="flex items-center gap-4 text-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
               <CheckCircle2 className="text-emerald-400" size={18} />
            </div>
            <span className="font-semibold">Setup your store in 2 minutes</span>
          </div>
          <div className="flex items-center gap-4 text-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
               <CheckCircle2 className="text-emerald-400" size={18} />
            </div>
            <span className="font-semibold">Free offline POS software included</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Registration Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-4 sm:p-12 relative custom-scrollbar bg-slate-50/50">
        
        {/* Mobile Logo */}
        <Link to="/" className="absolute top-8 left-6 lg:hidden flex items-center gap-2">
            <img src={logo} alt="Logo" className="h-8 w-auto" />
            <span className="text-xl font-black text-slate-800">ERP<span className="text-indigo-600">Core</span></span>
        </Link>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[480px] bg-white p-4 sm:p-5 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 my-8 lg:my-0"
        >
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Create an account</h2>
            <p className="text-slate-500 font-medium">Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Log in here</Link></p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Business Name & Subdomain */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Business / Shop Name *</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                <input 
                  type="text" required name="business_name" value={formData.business_name} onChange={handleChange}
                  placeholder="e.g. My Super Shop" 
                  className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-semibold text-slate-800 placeholder:font-normal"
                />
              </div>
              {subdomainPreview && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  className="flex items-center gap-2 mt-2 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100"
                >
                  <Globe size={14} className="text-indigo-500 shrink-0" />
                  <p className="text-xs font-medium text-slate-600 truncate">
                    Your store URL: <span className="font-bold text-indigo-700">{subdomainPreview}.erpcore.test</span>
                  </p>
                </motion.div>
              )}
            </div>

            {/* Owner Name */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Your Full Name *</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                <input 
                  type="text" required name="name" value={formData.name} onChange={handleChange}
                  placeholder="Your Full Name" 
                  className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-semibold text-slate-800 placeholder:font-normal"
                />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                  <input 
                    type="email" required name="email" value={formData.email} onChange={handleChange}
                    placeholder="john@example.com" 
                    className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-semibold text-slate-800 placeholder:font-normal"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                  <input 
                    type="text" name="phone" value={formData.phone} onChange={handleChange}
                    placeholder="017XXXXXXXX" 
                    className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-semibold text-slate-800 placeholder:font-normal"
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                    <input 
                      type="password" required name="password" minLength={8} value={formData.password} onChange={handleChange}
                      placeholder="Min 8 chars" 
                      className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-semibold text-slate-800 placeholder:font-normal"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Confirm Password *</label>
                  <div className="relative">
                    <ShieldCheck className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${passwordsMatch ? 'text-emerald-500' : passwordsMatch === false ? 'text-rose-500' : 'text-slate-400'}`} />
                    <input 
                      type="password" required name="password_confirmation" minLength={8} value={formData.password_confirmation} onChange={handleChange}
                      placeholder="Confirm password" 
                      className={`w-full h-12 pl-12 pr-4 bg-slate-50 border rounded-xl focus:bg-white focus:ring-2 outline-none transition-all font-semibold text-slate-800 placeholder:font-normal ${
                        passwordsMatch === false ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500'
                      }`}
                    />
                  </div>
                </div>
            </div>

            <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={isLoading || passwordsMatch === false}
                  className="w-full h-14 bg-slate-900 hover:bg-indigo-600 text-white font-bold rounded-xl shadow-[0_8px_20px_rgb(15,23,42,0.15)] hover:shadow-[0_8px_20px_rgb(79,70,229,0.25)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-lg disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading ? <Loader2 className="animate-spin h-6 w-6" /> : <>Create Account <ArrowRight size={20}/></>}
                </button>
                <p className="text-center text-xs font-medium text-slate-400 mt-6 leading-relaxed px-4">
                  By clicking "Create Account", you agree to our <br/> <a href="#" className="text-slate-600 font-bold hover:text-indigo-600 hover:underline">Terms of Service</a> and <a href="#" className="text-slate-600 font-bold hover:text-indigo-600 hover:underline">Privacy Policy</a>.
                </p>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}