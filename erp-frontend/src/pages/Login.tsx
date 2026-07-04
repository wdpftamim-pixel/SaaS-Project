import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { EyeOff, Eye, Loader2, Building2 } from "lucide-react"

import logo from "@/assets/logo_(2).png"

export default function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  
  const [tenantId, setTenantId] = useState("") 
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  //  Real-world SaaS Logic: Auto-detect subdomain from URL
  useEffect(() => {
    const hostname = window.location.hostname;
    // If the URL is something like shop2.yourdomain.com, extract 'shop2' automatically
    if (hostname !== 'localhost' && hostname !== '127.0.0.1' && !hostname.startsWith('www')) {
        const parts = hostname.split('.');
        if (parts.length > 2) {
            setTenantId(parts[0]);
        }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setIsLoading(true);
    setErrorMessage("");

    try {
      let apiUrl = "";
      
      if (tenantId.trim() !== "") {
          const cleanTenantId = tenantId.trim().toLowerCase();
          apiUrl = `http://${cleanTenantId}.erp-backend.test/api/login`;
      } else {
          apiUrl = `http://erp-backend.test/api/login`;
      }

      const response = await axios.post(apiUrl, { email, password });

     if (response.data.success) {
        const responseData = response.data.data || response.data;

        localStorage.setItem("auth_token", responseData.token);
        
        if (responseData.tenant_id) {
            localStorage.setItem("tenant_id", responseData.tenant_id);
        } else {
            localStorage.removeItem("tenant_id"); 
        }
        
        //  Role Logic
        let userRole = responseData.user?.roles?.[0]?.name;
        
        // If no role comes from backend (e.g., brand new tenant), default to Super Admin
        if (!userRole) {
            userRole = "Super Admin";
        }
        
        localStorage.setItem("user_role", userRole);
        
        // Navigation Logic
        if (!responseData.tenant_id) {
            navigate("/saas/dashboard"); 
        } else if (userRole === "Cashier") {
            navigate("/pos/terminal"); 
        } else {
            navigate("/dashboard"); 
        }
      }
    } catch (error: any) {
      if (error.response && error.response.data) {
        setErrorMessage(error.response.data.message || "Invalid credentials.");
      } else if (error.message === "Network Error") {
         setErrorMessage("Network Error: Could not connect to the workspace. Please check the URL.");
      } else {
        setErrorMessage("Server error. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full font-sans bg-slate-50">
      <div className="w-full lg:w-1/2 flex flex-col bg-white px-8 py-10 lg:px-24 justify-center relative shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        <div className="absolute top-8 left-8 lg:left-12 flex items-center gap-2">
           <img src={logo} alt="SaaS Software Logo" className="h-10 object-contain" />
        </div>

        <div className="w-full max-w-md mx-auto mt-12 lg:mt-0">
          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 mt-2 text-sm font-medium">Please enter your details to sign in to your account.</p>
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 bg-rose-50 text-rose-600 rounded-xl text-sm font-medium border border-rose-100 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600 block"></span>
              {errorMessage}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleLogin}>
            
            {/*  Professional Workspace URL Input Group */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                 <Label htmlFor="tenantId" className="text-slate-700 font-bold text-sm">Workspace URL</Label>
                 <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">Optional</span>
              </div>
              <div className="flex rounded-xl shadow-sm overflow-hidden border border-slate-200 focus-within:border-[#054451] focus-within:ring-1 focus-within:ring-[#054451] transition-all">
                <div className="bg-slate-50 px-3 flex items-center border-r border-slate-200">
                  <Building2 size={16} className="text-slate-400" />
                </div>
                <input 
                  id="tenantId" 
                  type="text" 
                  placeholder="your-shop-name" 
                  className="flex-1 h-12 px-3 text-sm focus:outline-none placeholder:text-slate-300"
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value.toLowerCase())}
                />
                <div className="bg-slate-50 px-4 flex items-center border-l border-slate-200 text-slate-500 text-sm font-medium">
                  .erp-backend.test
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-medium pt-1">Leave blank to log in as SaaS Super Admin.</p>
            </div>

            <div className="space-y-2 pt-2">
              <Label htmlFor="email" className="text-slate-700 font-bold text-sm">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="admin@example.com" 
                className="h-12 border-slate-200 rounded-xl focus-visible:ring-[#054451] bg-slate-50/50"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-slate-700 font-bold text-sm">Password</Label>
                <a href="#" className="text-sm font-bold text-[#054451] hover:underline">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  className="h-12 border-slate-200 rounded-xl pr-10 focus-visible:ring-[#054451] bg-slate-50/50" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2 pb-2">
              <Checkbox id="remember" className="border-slate-300 rounded text-[#054451] focus:ring-[#054451] data-[state=checked]:bg-[#054451] data-[state=checked]:border-[#054451]" />
              <Label htmlFor="remember" className="text-sm text-slate-600 font-medium cursor-pointer">
                Remember my device
              </Label>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full h-12 bg-[#054451] hover:bg-[#032e37] text-white text-base font-bold rounded-xl shadow-lg shadow-[#054451]/20 transition-all"
            >
              {isLoading ? <Loader2 className="animate-spin mr-2" size={20} /> : "Sign In to Account"}
            </Button>
          </form>
        </div>
      </div>

      <div className="hidden lg:flex lg:w-1/2 bg-[#054451] relative flex-col justify-center items-center p-12 overflow-hidden">
         
         <div className="absolute top-0 right-0 p-8 opacity-[0.03] flex flex-wrap w-64 gap-3 justify-end">
          {[...Array(15)].map((_, i) => <div key={i} className="w-12 h-12 bg-white rounded-lg"></div>)}
        </div>
        <div className="absolute bottom-0 left-0 p-8 opacity-[0.03] flex flex-wrap w-64 gap-3 justify-start">
          {[...Array(10)].map((_, i) => <div key={i} className="w-12 h-12 bg-white rounded-lg"></div>)}
        </div>

        <div className="relative w-full max-w-md mb-12 z-10">
          <div className="bg-white rounded-xl p-6 shadow-2xl mr-12 mb-8">
            <div className="flex justify-between items-center mb-6">
              <span className="font-semibold text-gray-700">Analytics</span>
              <div className="flex gap-2 text-[10px] text-gray-400 font-medium bg-gray-50 p-1 rounded-md">
                <span className="px-2 py-1 bg-white rounded shadow-sm text-gray-800">Weekly</span>
                <span className="px-2 py-1">Monthly</span>
                <span className="px-2 py-1">Yearly</span>
              </div>
            </div>
            <div className="h-24 w-full border-b border-gray-100 flex items-end relative overflow-hidden">
                <svg viewBox="0 0 100 30" className="absolute w-full h-full preserve-3d">
                  <path d="M0 25 L20 15 L40 20 L60 10 L80 15 L100 5 L100 30 L0 30 Z" fill="#e6eff0" />
                  <polyline fill="none" stroke="#054451" strokeWidth="1" points="0,25 20,15 40,20 60,10 80,15 100,5" />
                  <polyline fill="none" stroke="#8fb7bd" strokeWidth="1" points="0,20 25,25 45,10 65,15 85,10 100,15" />
                </svg>
            </div>
            <div className="flex justify-between mt-3 text-[10px] text-gray-400 font-medium px-1">
              <span>MON</span><span>TUE</span><span>WED</span><span>THU</span>
            </div>
          </div>

          <div className="absolute -bottom-10 -right-4 bg-white p-6 rounded-2xl shadow-2xl w-52 h-52 flex items-center justify-center">
              <div className="relative w-36 h-36 rounded-full border-[18px] border-gray-100">
                <div className="absolute inset-0 rounded-full border-[18px] border-[#054451] border-t-transparent border-l-transparent rotate-45"></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-sm text-gray-500 font-medium">Total</span>
                  <span className="text-2xl font-bold text-gray-800">42%</span>
                </div>
              </div>
          </div>
        </div>

        <div className="text-center mt-20 max-w-sm z-10 text-white">
          <h3 className="text-2xl font-semibold mb-4">Welcome to Multi-Tenant SaaS ERP</h3>
          <p className="text-[#a4c5ca] text-sm leading-relaxed">
            Scalable, secure, and intuitive platform to manage all your business operations from one place.
          </p>
        </div>
      </div>
    </div>
  )
}