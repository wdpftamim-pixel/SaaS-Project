import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Building2, Search, Plus, Loader2, MoreVertical, Edit, Trash2, Globe, ShieldCheck, X, } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  domain: string;
  plan_name: string;
  plan_id: string | number | null;
  is_active: boolean;
  created_at: string;
}

export default function TenantList() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [plans, setPlans] = useState<any[]>([]); //  Plans store 
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  //  Form State (Phone, Address, Plan ID 
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    address: "",
    plan_id: ""
  });

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } });

  const fetchData = async () => {
    setLoading(true);
    try {
     
      const [tenantsRes, plansRes] = await Promise.all([
        axios.get("saas/tenants", getAuthHeaders()),
        axios.get("saas/plans", getAuthHeaders())
      ]);
      if (tenantsRes.data.success) setTenants(tenantsRes.data.data);
      if (plansRes.data.success) setPlans(plansRes.data.data);
    } catch (error) {
      toast.error("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (mode: "add" | "edit", tenant?: Tenant) => {
    setModalMode(mode);
    if (mode === "edit" && tenant) {
      setFormData({ 
        id: tenant.id, 
        name: tenant.name, 
        email: tenant.email,
        phone: tenant.phone || "",
        address: tenant.address || "",
        plan_id: tenant.plan_id ? String(tenant.plan_id) : ""
      });
    } else {
      setFormData({ id: "", name: "", email: "", phone: "", address: "", plan_id: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (modalMode === "add") {
        const res = await axios.post("saas/tenants", formData, getAuthHeaders());
        if (res.data.success) toast.success(res.data.message);
      } else {
        const res = await axios.put(`saas/tenants/${formData.id}`, formData, getAuthHeaders());
        if (res.data.success) toast.success(res.data.message);
      }
      setIsModalOpen(false);
      fetchData(); 
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const action = currentStatus ? "Suspend" : "Activate";
    if (!window.confirm(`Are you sure you want to ${action} this tenant?`)) return;

    try {
      const res = await axios.patch(`saas/tenants/${id}/toggle-status`, {}, getAuthHeaders());
      if (res.data.success) {
        toast.success(res.data.message);
        fetchData(); 
      }
    } catch (error) {
      toast.error("Failed to change status.");
    }
  };

  const filteredTenants = tenants.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.domain.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 relative">
      
      {/* --- Header Section --- */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="bg-[#054451] p-3 rounded-xl text-white shadow-md">
            <Building2 size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Registered Businesses</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Manage all tenants operating on the SaaS platform.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input 
              placeholder="Search business or domain..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-11 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-[#054451]" 
            />
          </div>
          <Button onClick={() => openModal("add")} className="h-11 px-5 rounded-xl bg-[#054451] hover:bg-[#032e37] text-white shadow-sm font-bold flex-shrink-0">
            <Plus className="mr-2 h-4 w-4" /> Add Tenant
          </Button>
        </div>
      </div>

      {/* --- Table Section --- */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader className="bg-slate-50/80 border-b border-slate-100">
              <TableRow>
                <TableHead className="font-bold text-slate-500 pl-6 py-4">BUSINESS DETAILS</TableHead>
                <TableHead className="font-bold text-slate-500">DOMAIN</TableHead>
                <TableHead className="font-bold text-slate-500">PLAN</TableHead>
                <TableHead className="font-bold text-slate-500 text-center">STATUS</TableHead>
                <TableHead className="font-bold text-slate-500 text-right pr-6">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-64">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#054451]" />
                  </TableCell>
                </TableRow>
              ) : filteredTenants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-64 text-slate-500 font-bold">No businesses found</TableCell>
                </TableRow>
              ) : (
                filteredTenants.map((tenant) => (
                  <TableRow key={tenant.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-base">{tenant.name}</span>
                        <span className="text-[11px] text-slate-500 font-medium">{tenant.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-slate-400" />
                        <span className="text-sm font-medium text-slate-700">{tenant.domain}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-bold text-slate-700">{tenant.plan_name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                        tenant.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {tenant.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-slate-100"><MoreVertical className="h-4 w-4 text-slate-500" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-lg border-slate-100">
                          <DropdownMenuItem onClick={() => openModal("edit", tenant)} className="cursor-pointer font-medium hover:bg-slate-50">
                            <Edit className="mr-2 h-4 w-4" /> Manage
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleStatus(tenant.id, tenant.is_active)} className="cursor-pointer font-medium text-rose-600 hover:bg-rose-50">
                            <Trash2 className="mr-2 h-4 w-4" /> {tenant.is_active ? 'Suspend' : 'Activate'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* --- Add/Edit Modal --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-black text-slate-800">{modalMode === "add" ? "Register New Business" : "Update Business Details"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-rose-500"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {modalMode === "add" && (
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Tenant ID (Subdomain)</label>
                  <Input required placeholder="e.g. shop2" value={formData.id} onChange={(e) => setFormData({...formData, id: e.target.value.toLowerCase().replace(/\s+/g, '')})} className="bg-slate-50 focus-visible:ring-[#054451]" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-sm font-bold text-slate-700">Business Name</label>
                  <Input required placeholder="Enter business name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="bg-slate-50 focus-visible:ring-[#054451]"/>
                </div>

                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-sm font-bold text-slate-700">Admin Email</label>
                  <Input required type="email" placeholder="admin@example.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="bg-slate-50 focus-visible:ring-[#054451]"/>
                </div>

                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-sm font-bold text-slate-700">Phone</label>
                  <Input placeholder="Optional" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="bg-slate-50 focus-visible:ring-[#054451]"/>
                </div>
              </div>

              {/*  Plan Dropdown */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Assign Subscription Plan</label>
                <select 
                  value={formData.plan_id} 
                  onChange={(e) => setFormData({...formData, plan_id: e.target.value})}
                  className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus-visible:ring-[#054451] focus-visible:outline-none"
                >
                  <option value="">Select a Plan (Optional)</option>
                  {plans.map(plan => (
                    <option key={plan.id} value={plan.id}>{plan.name} - ৳{plan.price}/mo</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Address</label>
                <Input placeholder="Optional address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="bg-slate-50 focus-visible:ring-[#054451]"/>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl font-bold">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="rounded-xl bg-[#054451] hover:bg-[#032e37] text-white font-bold w-28">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}