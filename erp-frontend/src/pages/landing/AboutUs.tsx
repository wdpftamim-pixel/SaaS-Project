import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Menu, X, ArrowRight, Code2, Rocket, Heart } from "lucide-react"; 
import logo from "@/assets/logo_(2).png";
import tamimImg from "@/assets/tamim.jpg"; 

export default function AboutUs() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#fafcff] font-sans overflow-hidden">
      
      {/* ==========================================
          1. HEADER / NAVIGATION BAR
      ========================================== */}
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-white/80 backdrop-blur-md shadow-sm py-3" : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img src={logo} alt="ERPSaaS Logo" className="h-10 md:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-sm" />
            <span className="text-xl font-black text-slate-800 tracking-tight hidden sm:block">
              ERP<span className="text-indigo-600">SaaS</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 bg-white/50 backdrop-blur-md px-8 py-2.5 rounded-full border border-slate-200/50 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
            <Link to="/#features" className="text-[13px] font-bold text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-wider">Features</Link>
            <Link to="/#pricing" className="text-[13px] font-bold text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-wider">Pricing</Link>
            <Link to="/about" className="text-[13px] font-black text-indigo-600 uppercase tracking-wider">About Us</Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Sign In</Link>
            <Link to="/register" className="h-11 px-6 flex items-center justify-center rounded-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-[0_8px_20px_rgb(15,23,42,0.2)] transition-all hover:-translate-y-0.5">Start Free Trial</Link>
          </div>

          <button className="md:hidden text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="absolute top-full left-0 w-full bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-2xl py-6 px-6 flex flex-col gap-5 md:hidden"
          >
            <Link to="/#features" className="text-lg font-bold text-slate-700 hover:text-indigo-600" onClick={() => setMobileMenuOpen(false)}>Features</Link>
            <Link to="/#pricing" className="text-lg font-bold text-slate-700 hover:text-indigo-600" onClick={() => setMobileMenuOpen(false)}>Pricing</Link>
            <Link to="/about" className="text-lg font-black text-indigo-600" onClick={() => setMobileMenuOpen(false)}>About Us</Link>
            <hr className="border-slate-100 my-2" />
            <Link to="/login" className="text-lg font-bold text-slate-700 text-center py-2" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
            <Link to="/register" className="h-14 w-full flex items-center justify-center rounded-2xl bg-indigo-600 text-white font-bold text-lg shadow-lg shadow-indigo-200" onClick={() => setMobileMenuOpen(false)}>Start 14-Day Free Trial</Link>
          </motion.div>
        )}
      </header>

      {/* ==========================================
          2. HERO SECTION
      ========================================== */}
      <section className="relative pt-40 pb-20 px-6 lg:px-8 max-w-4xl mx-auto text-center">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-500/10 blur-[100px] rounded-full -z-10"></div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight mb-6"
        >
          Empowering Businesses with <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-sky-500">Smart Technology.</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed"
        >
          We built ERPSaaS to eliminate the complexity of business management. Our goal is to provide a seamless, robust, and scalable platform for businesses in Bangladesh and beyond.
        </motion.p>
      </section>

      {/* ==========================================
          3. OUR MISSION
      ========================================== */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:shadow-xl transition-all">
            <Rocket className="mx-auto h-12 w-12 text-indigo-500 mb-6" />
            <h3 className="text-xl font-bold text-slate-800 mb-3">Our Mission</h3>
            <p className="text-slate-500 font-medium">To democratize enterprise-grade software for small and medium retail businesses at an affordable price.</p>
          </div>
          <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:shadow-xl transition-all">
            <Heart className="mx-auto h-12 w-12 text-rose-500 mb-6" />
            <h3 className="text-xl font-bold text-slate-800 mb-3">Our SaaS Values</h3>
            <p className="text-slate-500 font-medium">Customer first, continuous innovation, and uncompromising data security are the pillars of our platform.</p>
          </div>
          <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:shadow-xl transition-all">
            <Code2 className="mx-auto h-12 w-12 text-sky-500 mb-6" />
            <h3 className="text-xl font-bold text-slate-800 mb-3">Future Vision</h3>
            <p className="text-slate-500 font-medium">To become the backbone of retail operations across Asia by integrating AI-driven insights and automation.</p>
          </div>
        </div>
      </section>

      {/* ==========================================
          4. DEVELOPER SECTION
      ========================================== */}
      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-slate-900 rounded-[3rem] p-10 md:p-16 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            {/* Developer Image */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
              className="w-48 h-48 md:w-56 md:h-56 shrink-0 relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-sky-400 rounded-full blur-lg opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
              <img 
                src={tamimImg} 
                alt="Tamim Hasan" 
                className="relative w-full h-full object-cover rounded-full border-4 border-slate-800 shadow-2xl z-10 grayscale hover:grayscale-0 transition-all duration-500"
              />
            </motion.div>

            {/* Developer Info */}
            <div className="text-center md:text-left">
              <span className="text-indigo-400 font-black tracking-widest uppercase text-xs mb-2 block">LEAD DEVELOPER & PHYSICIST</span>
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Tamim Hasan</h2>
              <p className="text-slate-400 text-base md:text-lg leading-relaxed mb-6 font-medium">
               Professional software developer and physics enthusiast focused on building scalable, efficient, and impactful digital solutions. Experienced in web development, system architecture, and problem-solving with a strong analytical mindset. Passionate about combining scientific thinking with modern technology to create reliable products and meaningful user experiences. Continuously learning, innovating, and delivering solutions that drive real-world impact.
              </p>
              
              <div className="flex items-center justify-center md:justify-start gap-4">
                {/*  GITHUB SVG */}
                <a href="#" className="p-3 rounded-full bg-slate-800 hover:bg-indigo-600 text-white transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
                </a>
                {/*  LINKEDIN SVG */}
                <a href="#" className="p-3 rounded-full bg-slate-800 hover:bg-sky-500 text-white transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                </a>
                <a href="mailto:tamim@gmail.com" className="h-11 px-6 rounded-full bg-white text-slate-900 font-bold hover:bg-slate-200 transition-colors flex items-center justify-center text-sm">Say Hello!</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          5. FOOTER (Shared Component Ideally)
      ========================================== */}
      <footer className="bg-[#0b1120] text-slate-400 py-16 border-t border-slate-800/50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-12 relative z-10">
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-3 mb-6 group">
              <div className="bg-white p-1.5 rounded-xl shadow-lg transition-transform group-hover:scale-105">
                 <img src={logo} alt="ERPSaaS Logo" className="h-8 w-auto object-contain" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">ERP<span className="text-indigo-500">SaaS</span></span>
            </Link>
            <p className="text-sm font-medium max-w-sm leading-relaxed text-slate-400 mb-8">
              The ultimate multi-tenant SaaS ERP platform designed specifically for retail and wholesale businesses in Bangladesh.
            </p>
            <div className="flex items-center gap-3">
               {/*  FACEBOOK SVG */}
               <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all">
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
               </a>
               {/*  TWITTER SVG */}
               <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all">
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
               </a>
            </div>
          </div>

          <div className="lg:col-span-2 lg:col-start-6">
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Product</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link to="/#features" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500"/> Features</Link></li>
              <li><Link to="/#pricing" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500"/> Pricing</Link></li>
              <li><Link to="/about" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500"/> About Us</Link></li>
            </ul>
          </div>
          
          <div className="lg:col-span-2">
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Legal</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500"/> Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500"/> Contact Us</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8 border-t border-slate-800/80 text-sm font-medium flex justify-between items-center relative z-10">
          <p>© {new Date().getFullYear()} ERP SaaS. All rights reserved.</p>
          <p className="flex items-center gap-1.5">Made with <span className="text-rose-500 animate-pulse">♥</span> in Bangladesh</p>
        </div>
      </footer>

    </div>
  );
}