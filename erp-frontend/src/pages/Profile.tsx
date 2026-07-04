import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const [authUser, setAuthUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form States
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  // Avatar Upload States
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tenantId = localStorage.getItem("tenant_id");
  const isSaaSAdmin = !tenantId;

  //  Fetch User Data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("auth_token");
        if (!token) return;

        const apiUrl = isSaaSAdmin
          ? `http://erp-backend.test/api/me`
          : `http://${tenantId}.erp-backend.test/api/me`;

        const res = await axios.get(apiUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success) {
          const user = res.data.user;
          setAuthUser(user);

          const nameParts = user.name ? user.name.split(" ") : ["", ""];
          setFirstName(nameParts[0] || "");
          setLastName(nameParts.slice(1).join(" ") || "");
          setEmail(user.email || "");
        }
      } catch (error) {
        console.error("Failed to load user profile", error);
        toast.error("Failed to load profile data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [isSaaSAdmin, tenantId]);

  //  Handle Image Selection & Preview
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file)); // Show preview instantly
    }
  };

  //  Handle Form Submission (Save to Database)
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const token = localStorage.getItem("auth_token");
      
      // Dynamic URL for updating profile
      const apiUrl = isSaaSAdmin
        ? `http://erp-backend.test/api/profile/update`
        : `http://${tenantId}.erp-backend.test/api/profile/update`;

      // FormData is required when uploading files
      const formData = new FormData();
      formData.append("name", `${firstName} ${lastName}`.trim());
      
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await axios.post(apiUrl, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" 
        },
      });

      if (res.data.success) {
        toast.success("Profile updated successfully!");
        setAuthUser(res.data.user); // Update UI with new data
        setAvatarFile(null); // Reset file state
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="animate-spin text-[#054451]" size={40} />
      </div>
    );
  }

  const userRole = authUser?.roles?.[0]?.name || (isSaaSAdmin ? "Super Admin (SaaS)" : "User");
  
  // Decide which image to show: Preview (if selected newly) OR Existing Database Avatar
  const existingAvatarUrl = authUser?.avatar 
    ? (isSaaSAdmin ? `http://erp-backend.test${authUser.avatar}` : `http://${tenantId}.erp-backend.test${authUser.avatar}`)
    : null;
    
  const displayAvatar = avatarPreview || existingAvatarUrl;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800">My Profile</h2>
        <p className="text-slate-500 mt-1">Manage your account settings and preferences.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
        
        {/* Profile Header & Avatar Area */}
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-100">
          {displayAvatar ? (
            <img 
              src={displayAvatar} 
              alt="Profile" 
              className="w-24 h-24 rounded-full border-4 border-slate-100 object-cover shadow-md"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[#054451] text-white flex items-center justify-center text-4xl font-bold shadow-md">
              {authUser?.name ? authUser.name.charAt(0).toUpperCase() : "U"}
            </div>
          )}
          
          <div>
            <h3 className="text-2xl font-bold text-slate-800">{authUser?.name || "Loading..."}</h3>
            <p className="text-slate-500 font-medium uppercase tracking-wide text-sm mt-1">{userRole}</p>
            <div className="flex gap-3 mt-4">
               {/* Hidden file input */}
               <input 
                 type="file" 
                 accept="image/*" 
                 ref={fileInputRef} 
                 onChange={handleAvatarChange} 
                 className="hidden" 
               />
               <Button 
                 variant="outline" 
                 size="sm" 
                 className="font-semibold text-slate-600"
                 onClick={() => fileInputRef.current?.click()} // Triggers the hidden input
               >
                 Upload New Avatar
               </Button>
               
               {avatarPreview && (
                 <Button 
                   variant="ghost" 
                   size="sm" 
                   className="text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                   onClick={() => { setAvatarPreview(null); setAvatarFile(null); }}
                 >
                   Cancel Selection
                 </Button>
               )}
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form className="grid gap-8 max-w-2xl" onSubmit={handleSaveChanges}>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="font-semibold text-slate-700">First Name</Label>
              <Input 
                id="firstName" 
                value={firstName} 
                onChange={(e) => setFirstName(e.target.value)}
                className="bg-slate-50 border-slate-200 focus-visible:ring-[#054451] h-11" 
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="font-semibold text-slate-700">Last Name</Label>
              <Input 
                id="lastName" 
                value={lastName} 
                onChange={(e) => setLastName(e.target.value)}
                className="bg-slate-50 border-slate-200 focus-visible:ring-[#054451] h-11" 
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="font-semibold text-slate-700">Email Address</Label>
            <Input 
              id="email" 
              type="email" 
              value={email} 
              disabled // Usually, emails shouldn't be changed easily without verification
              className="bg-slate-100 border-slate-200 text-slate-500 h-11 cursor-not-allowed" 
            />
            <p className="text-xs text-slate-400 mt-1">Contact your system administrator if you need to change your email address.</p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <Button 
              type="submit" 
              disabled={isSaving}
              className="bg-[#054451] hover:bg-[#04333d] h-11 px-8 rounded-xl font-bold transition-all shadow-md hover:shadow-lg"
            >
              {isSaving ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}