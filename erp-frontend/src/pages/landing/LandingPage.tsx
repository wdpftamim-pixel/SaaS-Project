import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Menu, X, ArrowRight, PlayCircle, CheckCircle2, Star, 
  ShoppingCart, Package, Store, TrendingUp, Activity, 
  MonitorSmartphone, PieChart, Users, Shield, Zap, 
  BarChart3, ChevronDown, ChevronUp, Clock,
   Smartphone, Headphones, Truck,
} from "lucide-react";
import logo from "@/assets/logo_(2).png";

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Handle Navbar Background on Scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth scroll for anchor links
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const faqs = [
    {
      question: "How does the 14-day free trial work?",
      answer: "You get full access to all Professional plan features for 14 days. No credit card required. We'll remind you before the trial ends, and you can choose a plan or cancel anytime."
    },
    {
      question: "Can I use ERPCore offline?",
      answer: "Absolutely! Our POS app works completely offline. When you reconnect to the internet, all your sales data automatically syncs to the cloud."
    },
    {
      question: "Is my data secure?",
      answer: "We use bank-level 256-bit SSL encryption, daily automated backups, and secure cloud storage on Amazon Web Services (AWS). Your data is always safe."
    },
    {
      question: "Can I switch plans later?",
      answer: "Yes! You can upgrade or downgrade your plan at any time. We'll prorate the billing automatically based on your usage."
    },
    {
      question: "Do you provide support in Bengali?",
      answer: "Haan! We provide full support in both English and Bengali. Our support team is based in Bangladesh and understands your business needs."
    },
    {
      question: "Can I import my existing product data?",
      answer: "Yes! You can easily import products, customers, and suppliers using Excel/CSV files. We also provide guided setup assistance."
    }
  ];

  const solutions = [
    {
      icon: <Store size={32} />,
      title: "Retail Stores",
      description: "Complete POS solution for clothing, electronics, grocery, and more.",
      features: ["Barcode scanning", "Customer loyalty", "Multi-payment support"]
    },
    {
      icon: <Truck size={32} />,
      title: "Wholesale Business",
      description: "Manage bulk orders, multiple price lists, and B2B transactions.",
      features: ["Wholesale pricing", "Bulk invoicing", "Order management"]
    },
    {
      icon: <ShoppingCart size={32} />,
      title: "Super Shops",
      description: "Multi-branch management with centralized inventory control.",
      features: ["Branch transfers", "Consolidated reports", "Employee management"]
    },
    {
      icon: <Package size={32} />,
      title: "E-commerce",
      description: "Seamlessly integrate online and offline sales channels.",
      features: ["Website integration", "Inventory sync", "Order fulfillment"]
    }
  ];

  return (
    <div className="min-h-screen bg-[#fafcff] font-sans overflow-x-hidden">
      
      {/* ==========================================
          1. ENHANCED HEADER / NAVIGATION BAR
      ========================================== */}
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled 
            ? "bg-white/90 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.05)] py-3 border-b border-slate-100" 
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
          
          {/* Logo Section - Fixed white background handling */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative p-1.5 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-slate-100 group-hover:scale-105 transition-transform duration-300">
              <img 
                src={logo} 
                alt="ERPCore Logo" 
                className="h-10 md:h-12 w-auto object-contain" 
              />
            </div>
            <span className="text-xl font-black text-slate-800 tracking-tight hidden sm:block">
              ERP<span className="text-indigo-600">SaaS</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-white/60 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200/60 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
            {[
              { label: 'Features', id: 'features' },
              { label: 'Solutions', id: 'solutions' },
              { label: 'Pricing', id: 'pricing' },
              { label: 'FAQ', id: 'faq' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="px-5 py-2 text-[13px] font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all uppercase tracking-wider"
              >
                {item.label}
              </button>
            ))}
            <Link 
              to="/about" 
              className="px-5 py-2 text-[13px] font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all uppercase tracking-wider"
            >
              About Us
            </Link>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link 
              to="/login" 
              className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="h-11 px-6 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-sm font-bold shadow-[0_8px_20px_rgb(79,70,229,0.3)] transition-all hover:shadow-[0_12px_24px_rgb(79,70,229,0.4)] hover:-translate-y-0.5 active:translate-y-0"
            >
              Start Free Trial
              <ArrowRight size={16} className="ml-2" />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute top-full left-0 w-full bg-white/98 backdrop-blur-xl border-b border-slate-200 shadow-2xl overflow-hidden md:hidden"
            >
              <div className="py-6 px-6 flex flex-col gap-2">
                {[
                  { label: 'Features', id: 'features' },
                  { label: 'Solutions', id: 'solutions' },
                  { label: 'Pricing', id: 'pricing' },
                  { label: 'FAQ', id: 'faq' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      scrollToSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className="text-lg font-bold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 px-4 py-3 rounded-xl transition-all text-left"
                  >
                    {item.label}
                  </button>
                ))}
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-bold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 px-4 py-3 rounded-xl transition-all"
                >
                  About Us
                </Link>
                <hr className="border-slate-200 my-3" />
                <Link 
                  to="/login" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-bold text-slate-700 text-center py-3 hover:bg-slate-50 rounded-xl transition-all"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-14 flex items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-lg shadow-lg shadow-indigo-200 hover:shadow-xl transition-all"
                >
                  Start 14-Day Free Trial
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ==========================================
          2. ENHANCED HERO SECTION
      ========================================== */}
      <section className="relative pt-32 pb-24 lg:pt-44 lg:pb-36 px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        
        {/* Enhanced Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-sky-500/20 blur-[120px] rounded-full -z-10"></div>
          <div className="absolute top-40 -right-32 w-[500px] h-[500px] bg-gradient-to-bl from-sky-400/20 to-indigo-400/10 blur-[100px] rounded-full -z-10 hidden lg:block"></div>
          <div className="absolute -bottom-10 -left-32 w-[400px] h-[400px] bg-gradient-to-tr from-purple-400/10 to-pink-400/10 blur-[100px] rounded-full -z-10 hidden lg:block"></div>
        </div>

        {/* Top Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-indigo-200 shadow-lg shadow-indigo-100/50 text-slate-800 font-bold text-[11px] tracking-widest uppercase mb-8 group cursor-pointer hover:scale-105 transition-transform"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
          </span>
          The #1 Cloud ERP in Bangladesh
          <Zap size={14} className="text-amber-500 ml-1" />
        </motion.div>

        {/* Main Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-6xl lg:text-[80px] xl:text-[90px] font-black text-slate-900 tracking-tight leading-[1.05] max-w-6xl"
        >
          Manage your entire business in{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500">
            One Software.
          </span>
        </motion.h1>

        {/* Sub-headline */}
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 text-lg md:text-xl lg:text-2xl text-slate-500 font-medium max-w-3xl leading-relaxed"
        >
          Powerful POS, real-time inventory, accounting, and HR management—all seamlessly 
          integrated into a single cloud platform trusted by 500+ shops.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <Link 
            to="/register" 
            className="w-full sm:w-auto h-14 px-10 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-base font-bold shadow-[0_12px_30px_rgb(79,70,229,0.3)] transition-all hover:shadow-[0_20px_40px_rgb(79,70,229,0.5)] hover:scale-105 active:scale-100 gap-2 group"
          >
            Start Your Free Trial 
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
          <button className="w-full sm:w-auto h-14 px-10 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-sm hover:bg-white border-2 border-slate-200 hover:border-indigo-200 text-slate-700 hover:text-indigo-600 text-base font-bold shadow-sm hover:shadow-md transition-all hover:scale-105 active:scale-100 gap-2 group">
            <PlayCircle size={20} className="group-hover:scale-110 transition-transform duration-300" /> 
            Watch Demo
          </button>
        </motion.div>

        {/* Trust Indicators */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-10 flex flex-wrap justify-center items-center gap-6 md:gap-10"
        >
          {[
            { text: 'No credit card required', icon: CheckCircle2 },
            { text: 'Setup in 2 minutes', icon: Clock },
            { text: 'Free offline POS app', icon: Smartphone },
            { text: '24/7 Support', icon: Headphones }
          ].map((item, idx) => (
            <span key={idx} className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <div className="p-1 rounded-full bg-emerald-100">
                <item.icon size={14} className="text-emerald-600" />
              </div>
              {item.text}
            </span>
          ))}
        </motion.div>

        {/* Hero Mockup */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-16 md:mt-24 w-full relative"
          style={{ perspective: '1200px' }}
        >
          <div className="relative rounded-2xl md:rounded-[2.5rem] bg-gradient-to-br from-slate-900 to-slate-800 border-[8px] md:border-[12px] border-slate-700 shadow-[0_40px_80px_rgba(0,0,0,0.3),0_20px_40px_rgba(79,70,229,0.1)] overflow-hidden transform rotate-x-[2deg] rotate-y-[-1deg] hover:rotate-x-0 hover:rotate-y-0 transition-all duration-700 ease-out group">
            
            {/* Browser Header */}
            <div className="h-10 md:h-12 bg-slate-800/90 backdrop-blur-sm flex items-center px-4 gap-3 border-b border-slate-700/50">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              </div>
              <div className="flex-1 mx-4 h-6 bg-slate-700/50 rounded-full flex items-center justify-center">
                <div className="flex gap-1.5">
                  <div className="w-16 h-2 bg-slate-600/50 rounded-full"></div>
                  <Shield size={10} className="text-emerald-400" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-4 h-4 rounded bg-slate-600/50"></div>
                <div className="w-4 h-4 rounded bg-slate-600/50"></div>
              </div>
            </div>

            {/* Dashboard Content */}
            <div className="h-[350px] md:h-[550px] bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8 flex gap-4 md:gap-6">
              {/* Sidebar */}
              <div className="w-20 md:w-52 h-full bg-white rounded-2xl shadow-inner border border-slate-200 hidden sm:flex flex-col p-4 gap-3">
                {[
                  { icon: BarChart3, label: 'Dashboard', active: true },
                  { icon: ShoppingCart, label: 'Sales' },
                  { icon: Package, label: 'Inventory' },
                  { icon: PieChart, label: 'Reports' },
                  { icon: Users, label: 'Staff' },
                ].map((item, i) => (
                  <div 
                    key={i} 
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                      item.active 
                        ? 'bg-indigo-50 text-indigo-600 shadow-sm' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <item.icon size={18} />
                    <span className="text-xs font-bold hidden md:block">{item.label}</span>
                  </div>
                ))}
              </div>
              
              {/* Main Content */}
              <div className="flex-1 flex flex-col gap-4 md:gap-6">
                {/* Top Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {[
                    { label: 'Revenue', value: '৳2.4L', trend: '+12%', color: 'emerald' },
                    { label: 'Orders', value: '1,234', trend: '+8%', color: 'blue' },
                    { label: 'Customers', value: '456', trend: '+15%', color: 'purple' },
                    { label: 'Products', value: '789', trend: '+5%', color: 'amber' },
                  ].map((metric, i) => (
                    <div key={i} className="h-20 md:h-24 bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="h-2.5 w-16 bg-slate-100 rounded-full"></div>
                        <span className={`text-[10px] font-bold text-${metric.color}-600 bg-${metric.color}-50 px-2 py-0.5 rounded-full`}>
                          {metric.trend}
                        </span>
                      </div>
                      <div className="h-5 w-3/4 bg-slate-200 rounded-md"></div>
                    </div>
                  ))}
                </div>
                
                {/* Chart Area */}
                <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="h-4 w-32 bg-slate-100 rounded-full"></div>
                    <div className="flex gap-2">
                      {['D', 'W', 'M', 'Y'].map((period, i) => (
                        <div 
                          key={i} 
                          className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                            i === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {period}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-end gap-3 h-[200px]">
                    {[45, 75, 50, 90, 65, 85, 100, 55, 80, 70, 60, 95].map((height, i) => (
                      <div key={i} className="flex-1 flex flex-col justify-end h-full group">
                        <div 
                          className="relative bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-lg transition-all duration-500 group-hover:from-indigo-500 group-hover:to-indigo-300"
                          style={{ height: `${height}%` }}
                        >
                          <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] px-2 py-1 rounded-lg whitespace-nowrap">
                            ৳{(height * 100).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Floating Review Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1, type: "spring", stiffness: 200 }}
            className="absolute -bottom-8 md:bottom-12 -right-6 md:-right-16 bg-white/95 backdrop-blur-sm p-5 rounded-2xl shadow-2xl border border-slate-100 flex items-center gap-4 hover:scale-105 transition-transform z-10"
          >
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((img) => (
                <img 
                  key={img}
                  src={`https://i.pravatar.cc/100?img=${img + 10}`} 
                  className="w-12 h-12 rounded-full border-3 border-white object-cover shadow-lg ring-2 ring-indigo-100" 
                  alt="User"
                />
              ))}
            </div>
            <div>
              <div className="flex text-amber-400 mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} fill="currentColor" />
                ))}
              </div>
              <p className="text-sm font-black text-slate-800">Loved by 500+ Shops</p>
              <p className="text-[11px] text-slate-500 font-medium">⭐ 4.9/5 on Trustpilot</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ==========================================
          3. SOCIAL PROOF SECTION
      ========================================== */}
      <section className="py-12 border-y border-slate-100 bg-white overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 to-white pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center relative z-10">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">Trusted by growing businesses across Bangladesh</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="text-2xl font-black text-slate-800 flex items-center gap-2"><ShoppingCart size={28} className="text-indigo-600"/> ShopX</div>
            <div className="text-2xl font-black text-slate-800 flex items-center gap-2"><Package size={28} className="text-emerald-500"/> RetailPro</div>
            <div className="text-2xl font-black text-slate-800 flex items-center gap-2"><Store size={28} className="text-rose-500"/> SuperMart</div>
            <div className="text-2xl font-black text-slate-800 flex items-center gap-2"><TrendingUp size={28} className="text-sky-500"/> TradeFlow</div>
            <div className="text-2xl font-black text-slate-800 hidden md:flex items-center gap-2"><Activity size={28} className="text-amber-500"/> BizCore</div>
          </div>
        </div>
      </section>

      {/* ==========================================
          4. SOLUTIONS SECTION
      ========================================== */}
      <section id="solutions" className="py-24 md:py-32 bg-white border-b border-slate-100 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 to-white pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-sky-50 text-sky-600 font-black tracking-widest uppercase text-xs mb-6 border border-sky-100"
            >
              Solutions for Every Business
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mb-6"
            >
              Built for <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-indigo-600">Bangladesh's</span> businesses
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-slate-500 font-medium"
            >
              Whether you run a small retail shop or manage a chain of superstores, we've got you covered.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {solutions.map((solution, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer"
              >
                <div className="flex items-start gap-6">
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 text-indigo-600 group-hover:scale-110 transition-transform">
                    {solution.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-black text-slate-800 mb-2">{solution.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-4">{solution.description}</p>
                    <ul className="space-y-2">
                      {solution.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm font-medium text-slate-600">
                          <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================
          5. FEATURES SECTION
      ========================================== */}
      <section id="features" className="py-24 md:py-32 bg-[#fafcff] relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 font-black tracking-widest uppercase text-xs mb-6 border border-indigo-100"
            >
              Why Choose ERPCore?
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mb-6 leading-tight"
            >
              Everything you need to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-sky-500">scale faster.</span>
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-slate-500 font-medium"
            >
              Replace 5 different messy tools with one unified platform. Manage sales, track inventory, and handle accounting effortlessly.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {/* Feature 1: POS */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:border-emerald-100 transition-all duration-300 group"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 shadow-inner group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <MonitorSmartphone size={32} strokeWidth={2} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-3">Smart POS</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-medium">Lightning-fast billing with offline support. Keep selling even when your internet drops. Syncs automatically when back online.</p>
            </motion.div>

            {/* Feature 2: Inventory */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              whileHover={{ y: -8 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:border-sky-100 transition-all duration-300 group"
            >
              <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-6 shadow-inner group-hover:bg-sky-600 group-hover:text-white transition-colors">
                <Package size={32} strokeWidth={2} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-3">Inventory Mgmt.</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-medium">Real-time stock tracking, barcode generation, low-stock alerts, and smooth multi-branch transfers.</p>
            </motion.div>

            {/* Feature 3: Accounting */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              whileHover={{ y: -8 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:border-amber-100 transition-all duration-300 group"
            >
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-6 shadow-inner group-hover:bg-amber-500 group-hover:text-white transition-colors">
                <PieChart size={32} strokeWidth={2} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-3">Accounting</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-medium">Automated cash flow statements, accurate profit & loss reports, day-end closing, and expense tracking.</p>
            </motion.div>

            {/* Feature 4: HR & Payroll */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              whileHover={{ y: -8 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:border-purple-100 transition-all duration-300 group"
            >
              <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6 shadow-inner group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Users size={32} strokeWidth={2} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-3">HR & Payroll</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-medium">Manage staff attendance effortlessly, process monthly payroll, and generate dynamic digital pay slips in one click.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==========================================
          6. PRICING SECTION
      ========================================== */}
      <section id="pricing" className="py-24 md:py-32 bg-white border-t border-slate-100 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-rose-50 text-rose-600 font-black tracking-widest uppercase text-xs mb-6 border border-rose-100"
            >
              Simple Pricing
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mb-6"
            >
              Choose the perfect plan for your business
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-slate-500 font-medium"
            >
              No hidden fees. Start with a 14-day free trial, upgrade or downgrade anytime.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            
            {/* Starter Plan */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm flex flex-col hover:shadow-xl transition-shadow"
            >
              <h3 className="text-2xl font-black text-slate-800 mb-2">Starter</h3>
              <p className="text-slate-500 text-sm font-medium mb-8">Perfect for small single shops.</p>
              <div className="mb-8">
                <span className="text-5xl font-black text-slate-900">৳499</span><span className="text-slate-500 font-medium">/month</span>
              </div>
              <ul className="space-y-5 mb-10 flex-1">
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> 1 User / Cashier</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> Up to 1,000 Products</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> 1 Branch Location</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> Basic Sales Reports</li>
              </ul>
              <Link to="/register" className="w-full h-14 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold transition-colors border border-slate-200">Start Free Trial</Link>
            </motion.div>

            {/* Professional Plan (Highlighted) */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-slate-900 rounded-[2rem] p-10 border border-slate-800 shadow-2xl flex flex-col relative transform md:-translate-y-6"
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-sky-500 text-white px-6 py-1.5 rounded-full text-xs font-black uppercase tracking-widest shadow-lg">Most Popular</div>
              <h3 className="text-2xl font-black text-white mb-2">Professional</h3>
              <p className="text-slate-400 text-sm font-medium mb-8">For growing businesses & super shops.</p>
              <div className="mb-8">
                <span className="text-5xl font-black text-white">৳1,499</span><span className="text-slate-400 font-medium">/month</span>
              </div>
              <ul className="space-y-5 mb-10 flex-1">
                <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><CheckCircle2 size={20} className="text-sky-400 shrink-0"/> Up to 5 Users</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><CheckCircle2 size={20} className="text-sky-400 shrink-0"/> Unlimited Products</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><CheckCircle2 size={20} className="text-sky-400 shrink-0"/> Up to 3 Branches</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><CheckCircle2 size={20} className="text-sky-400 shrink-0"/> Advanced Accounting</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-200"><CheckCircle2 size={20} className="text-sky-400 shrink-0"/> HR & Payroll System</li>
              </ul>
              <Link to="/register" className="w-full h-14 flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors shadow-lg shadow-indigo-900/50">Start Free Trial</Link>
            </motion.div>

            {/* Enterprise Plan */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-[2rem] p-10 border border-slate-200 shadow-sm flex flex-col hover:shadow-xl transition-shadow"
            >
              <h3 className="text-2xl font-black text-slate-800 mb-2">Enterprise</h3>
              <p className="text-slate-500 text-sm font-medium mb-8">Unlimited power for large chains.</p>
              <div className="mb-8 flex items-center h-[60px]">
                <span className="text-4xl font-black text-slate-900">Custom</span>
              </div>
              <ul className="space-y-5 mb-10 flex-1">
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> Unlimited Users</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> Unlimited Branches</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> API & Webhooks Access</li>
                <li className="flex items-center gap-3 text-sm font-bold text-slate-600"><CheckCircle2 size={20} className="text-indigo-500 shrink-0"/> Dedicated Support Manager</li>
              </ul>
              <Link to="/contact" className="w-full h-14 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold transition-colors border border-slate-200">Contact Sales</Link>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ==========================================
          7. FAQ SECTION
      ========================================== */}
      <section id="faq" className="py-24 md:py-32 bg-[#fafcff] relative">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-amber-50 text-amber-600 font-black tracking-widest uppercase text-xs mb-6 border border-amber-100"
            >
              FAQ
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight mb-6"
            >
              Got questions? <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-500">We've got answers.</span>
            </motion.h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-all"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between p-6 text-left"
                >
                  <span className="text-lg font-bold text-slate-800 pr-4">{faq.question}</span>
                  {activeFaq === idx ? (
                    <ChevronUp size={20} className="text-indigo-600 shrink-0" />
                  ) : (
                    <ChevronDown size={20} className="text-slate-400 shrink-0" />
                  )}
                </button>
                <AnimatePresence>
                  {activeFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-6 text-slate-600 leading-relaxed">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================
          8. CTA BANNER
      ========================================== */}
      <section className="py-20 px-6 lg:px-8">
          <div className="max-w-5xl mx-auto bg-gradient-to-br from-indigo-600 to-sky-500 rounded-[3rem] p-10 md:p-16 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white/10 blur-3xl rounded-full"></div>
              <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-white/10 blur-3xl rounded-full"></div>
              
              <div className="relative z-10">
                  <h2 className="text-3xl md:text-5xl font-black text-white mb-6 tracking-tight">Ready to transform your business?</h2>
                  <p className="text-indigo-100 text-lg md:text-xl font-medium mb-10 max-w-2xl mx-auto">Join thousands of smart retailers in Bangladesh who have already upgraded to ERPCore.</p>
                  <Link to="/register" className="inline-flex h-14 px-8 items-center justify-center rounded-full bg-white text-indigo-600 text-lg font-black shadow-xl hover:scale-105 transition-transform">
                      Create Your Free Account
                  </Link>
              </div>
          </div>
      </section>

      {/* ==========================================
          9. ENHANCED FOOTER
      ========================================== */}
      <footer className="bg-[#0b1120] text-slate-400 py-16 border-t border-slate-800/50 mt-10 relative overflow-hidden">
        
        {/* Subtle glowing top border */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-12 relative z-10">
          
          {/* Brand & Description */}
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-3 mb-6 group">
              {/* Logo wrapper - Fixed to handle white background */}
              <div className="bg-white p-1.5 rounded-xl shadow-lg shadow-white/5 transition-transform group-hover:scale-105">
                 <img src={logo} alt="ERPCore Logo" className="h-8 w-auto object-contain" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">ERP<span className="text-indigo-500">Core</span></span>
            </Link>
            <p className="text-sm font-medium max-w-sm leading-relaxed text-slate-400 mb-8">
              The ultimate multi-tenant SaaS ERP platform designed specifically for retail and wholesale businesses in Bangladesh. Manage sales, inventory, and accounts in one place.
            </p>
            
            {/* Social Icons - Using inline SVGs */}
            <div className="flex items-center gap-3">
               <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all">
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
               </a>
               <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all">
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
               </a>
               <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all">
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
               </a>
               <a href="#" className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all">
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
               </a>
            </div>
          </div>

          {/* Product Links */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Product</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><button onClick={() => scrollToSection('features')} className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Features</button></li>
              <li><button onClick={() => scrollToSection('pricing')} className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Pricing</button></li>
              <li><Link to="/login" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Login to Dashboard</Link></li>
              <li><Link to="/register" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Start Free Trial</Link></li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Legal</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Terms of Service</a></li>
              <li><a href="#" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Refund Policy</a></li>
              <li><a href="mailto:hello@erpcore.com" className="hover:text-indigo-400 transition-colors flex items-center gap-2 group"><ArrowRight size={14} className="text-slate-600 group-hover:text-indigo-500 transition-colors"/> Contact Us</a></li>
            </ul>
          </div>

          {/* Newsletter Section */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-sm">Stay Updated</h4>
            <p className="text-sm text-slate-400 mb-4 leading-relaxed">Subscribe to our newsletter for the latest software updates, features, and business tips.</p>
            <form className="flex flex-col gap-3">
              <input 
                type="email" 
                placeholder="Enter your email address" 
                className="bg-slate-800/50 border border-slate-700 text-white text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-indigo-500 focus:bg-slate-800 transition-all placeholder:text-slate-500" 
              />
              <button 
                type="button" 
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold py-3.5 rounded-xl transition-colors shadow-lg shadow-indigo-900/20"
              >
                Subscribe Now
              </button>
            </form>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8 border-t border-slate-800/80 text-sm font-medium flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
          <p className="text-slate-500">© {new Date().getFullYear()} ERPCore SaaS. All rights reserved.</p>
          <p className="flex items-center gap-1.5 text-slate-500">Made with <span className="text-rose-500 animate-pulse">♥</span> in Bangladesh</p>
        </div>
      </footer>

    </div>
  );
}