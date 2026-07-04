import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, ShieldAlert, Plus, Edit, Store, Mail, Phone, Lock, ShieldCheck, Camera, UserCircle } from "lucide-react"

export default function UsersRoles() {
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [users, setUsers] = useState<any[]>([])
  const [roles, setRoles] = useState<any[]>([])
  const [permissions, setPermissions] = useState<any>({})
  const [branches, setBranches] = useState<any[]>([])

  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false)
  const [editingUserId, setEditingUserId] = useState<number | null>(null)
  const [editingRoleId, setEditingRoleId] = useState<number | null>(null)

  const [userForm, setUserForm] = useState({ name: "", email: "", phone: "", password: "", password_confirmation: "", role: "", branch_id: "", is_active: 1 })
  const [rolePermissions, setRolePermissions] = useState<number[]>([])

  //   Image Upload States
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const tenantId = localStorage.getItem('tenant_id');
  const baseUrl = tenantId ? `http://${tenantId}.erp-backend.test` : 'http://erp-backend.test';
  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchData = async () => {
      setLoading(true)
      try {
          const [usersRes, rolesRes] = await Promise.all([
              axios.get(`/settings/users`, getAuthHeaders()),
              axios.get(`/settings/roles`, getAuthHeaders())
          ])
          setUsers(usersRes.data.users || [])
          setBranches(usersRes.data.branches || [])
          setRoles(rolesRes.data.roles || [])
          setPermissions(rolesRes.data.permissions || {})
      } catch (error) { toast.error("Failed to load data") }
      finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  //   Handle Image Change
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0]
          setAvatarFile(file)
          setAvatarPreview(URL.createObjectURL(file))
      }
  }

  const handleUserSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSubmitting(true)
      try {
          //   Use FormData for File Upload
          const formData = new FormData()
          Object.entries(userForm).forEach(([key, value]) => formData.append(key, value as string))
          if (avatarFile) formData.append("avatar", avatarFile)

          if (editingUserId) {
              formData.append("_method", "PUT") // Laravel workaround for multipart PUT
              await axios.post(`/settings/users/${editingUserId}`, formData, {
                  headers: { ...getAuthHeaders().headers, "Content-Type": "multipart/form-data" }
              })
          } else {
              await axios.post(`/settings/users`, formData, {
                  headers: { ...getAuthHeaders().headers, "Content-Type": "multipart/form-data" }
              })
          }
          toast.success("User saved successfully!")
          fetchData()
          setIsUserModalOpen(false)
      } catch (error: any) { 
          toast.error(error.response?.data?.message || "Failed to save user") 
      }
      finally { setIsSubmitting(false) }
  }

  const openUserEdit = (u: any) => {
      setUserForm({ 
          name: u.name, email: u.email, phone: u.phone || "", password: "", password_confirmation: "", 
          role: u.roles?.[0]?.name || "", branch_id: u.branch_id || "", is_active: u.is_active 
      })
      setAvatarFile(null)
      setAvatarPreview(u.avatar ? `${baseUrl}${u.avatar}` : null);
      setEditingUserId(u.id)
      setIsUserModalOpen(true)
  }

  const openNewUserModal = () => {
      setUserForm({ name: "", email: "", phone: "", password: "", password_confirmation: "", role: "", branch_id: "", is_active: 1 })
      setAvatarFile(null)
      setAvatarPreview(null)
      setEditingUserId(null)
      setIsUserModalOpen(true)
  }

  const openRoleEdit = (r: any) => {
      if (r.name === 'Super Admin') return toast.error("Super Admin permissions cannot be modified.")
      setEditingRoleId(r.id)
      setRolePermissions(r.permissions.map((p: any) => p.id))
      setIsRoleModalOpen(true)
  }

  const togglePermission = (id: number) => {
      setRolePermissions(prev => prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id])
  }

  const handleRoleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSubmitting(true)
      try {
          await axios.put(`/settings/roles/${editingRoleId}/permissions`, { permissions: rolePermissions }, getAuthHeaders())
          toast.success("Role permissions updated!")
          fetchData()
          setIsRoleModalOpen(false)
      } catch (error) { toast.error("Failed to update permissions") }
      finally { setIsSubmitting(false) }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-3.5 rounded-xl text-sky-600 border border-sky-100">
              <ShieldAlert size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Users & Roles (RBAC)</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Manage staff access, branches, and system permissions.</p>
          </div>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
            <button onClick={() => setActiveTab('users')} className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${activeTab === 'users' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Staff / Users</button>
            <button onClick={() => setActiveTab('roles')} className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${activeTab === 'roles' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Roles & Permissions</button>
        </div>
      </div>

      {/* ================= USERS TAB ================= */}
      {activeTab === 'users' && (
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden flex flex-col animate-in fade-in duration-500">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-700">System Users ({users.length})</h3>
              <Button onClick={openNewUserModal} className="bg-sky-600 hover:bg-sky-700 text-white font-bold">
                  <Plus className="h-4 w-4 mr-2"/> Add New User
              </Button>
          </div>
          <div className="overflow-x-auto min-h-[400px]">
              <Table>
                  <TableHeader className="bg-slate-50">
                      <TableRow>
                          <TableHead className="font-bold text-slate-500 pl-6">USER INFO</TableHead>
                          <TableHead className="font-bold text-slate-500">ASSIGNED ROLE</TableHead>
                          <TableHead className="font-bold text-slate-500">BRANCH</TableHead>
                          <TableHead className="font-bold text-slate-500 text-center">STATUS</TableHead>
                          <TableHead className="font-bold text-slate-500 text-right pr-6">ACTION</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {loading ? <TableRow><TableCell colSpan={5} className="h-48 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-sky-600" /></TableCell></TableRow>
                      : users.map(u => (
                          <TableRow key={u.id} className="hover:bg-slate-50">
                              <TableCell className="pl-6 py-4 flex items-center gap-3">
                                  {/*   Show Avatar in Table */}
                                  <div className="h-10 w-10 rounded-full border-2 border-slate-200 overflow-hidden bg-slate-100 flex-shrink-0">
                                        {u.avatar ? (
                                            <img src={`${baseUrl}${u.avatar}`} className="h-full w-full object-cover" alt="avatar" /> 
                                        ) : (
                                            <UserCircle className="h-full w-full text-slate-400 p-1" />
                                        )}
                                    </div>
                                  <div>
                                      <p className="font-bold text-slate-800">{u.name}</p>
                                      <p className="text-xs text-slate-500">{u.email} • {u.phone || 'No phone'}</p>
                                  </div>
                              </TableCell>
                              <TableCell>
                                  <span className="bg-sky-100 text-sky-700 px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider">{u.roles?.[0]?.name || 'No Role'}</span>
                              </TableCell>
                              <TableCell className="font-semibold text-slate-600 text-sm">{u.branch?.name || 'All Branches'}</TableCell>
                              <TableCell className="text-center">
                                  <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase ${u.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{u.is_active ? 'Active' : 'Suspended'}</span>
                              </TableCell>
                              <TableCell className="text-right pr-6">
                                  <Button variant="outline" size="sm" onClick={() => openUserEdit(u)} className="h-8 text-sky-600 border-sky-200 hover:bg-sky-50 font-bold"><Edit className="h-3 w-3 mr-1"/> Edit</Button>
                              </TableCell>
                          </TableRow>
                      ))}
                  </TableBody>
              </Table>
          </div>
      </div>
      )}

      {/* ROLES TAB (Same as before) */}
      {activeTab === 'roles' && (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-500">
          {loading ? <div className="col-span-3 h-48 flex justify-center items-center"><Loader2 className="h-8 w-8 animate-spin text-sky-600" /></div>
          : roles.map(r => (
              <div key={r.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                      <div className="flex justify-between items-start mb-4">
                          <div className={`p-3 rounded-xl ${r.name === 'Super Admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}><ShieldCheck size={24} /></div>
                          {r.name === 'Super Admin' && <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-2 py-1 rounded uppercase tracking-wider">Unrestricted</span>}
                      </div>
                      <h3 className="text-xl font-black text-slate-800">{r.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">Has {r.name === 'Super Admin' ? 'all' : r.permissions?.length || 0} assigned permissions.</p>
                  </div>
                  <Button onClick={() => openRoleEdit(r)} disabled={r.name === 'Super Admin'} variant={r.name === 'Super Admin' ? 'ghost' : 'outline'} className="mt-6 w-full font-bold border-slate-300 text-slate-700 hover:bg-slate-50">Manage Permissions</Button>
              </div>
          ))}
      </div>
      )}

      {/* ================= USER MODAL ================= */}
      <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
        <DialogContent className="sm:max-w-[700px] bg-white p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
          <DialogHeader className="p-6 bg-slate-50 border-b border-slate-100">
            <DialogTitle className="text-xl font-black text-slate-800">{editingUserId ? 'Edit Staff / User' : 'Create New User'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUserSubmit} className="p-6 space-y-5">
              
              {/*  Profile Image Upload Section */}
              <div className="flex justify-center mb-6">
                  <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      <input type="file" className="hidden" accept="image/*" ref={fileInputRef} onChange={handleImageChange} />
                      <div className="w-20 h-20 bg-slate-100 rounded-full border-4 border-white shadow-md flex items-center justify-center overflow-hidden">
                          {avatarPreview ? (
                              <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                              <UserCircle size={40} className="text-slate-300 group-hover:text-sky-400 transition-colors" />
                          )}
                      </div>
                      <button type="button" className="absolute bottom-0 right-0 bg-sky-600 text-white p-1.5 rounded-full shadow-lg hover:bg-sky-700 transition-colors">
                          <Camera size={14} />
                      </button>
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label className="font-bold text-slate-600">Full Name *</Label><Input required value={userForm.name} onChange={e=>setUserForm({...userForm, name: e.target.value})} className="h-11 bg-slate-50 font-bold"/></div>
                  <div className="space-y-1.5"><Label className="font-bold text-slate-600 flex items-center gap-1.5"><Phone size={14}/> Phone</Label><Input value={userForm.phone} onChange={e=>setUserForm({...userForm, phone: e.target.value})} className="h-11 bg-slate-50"/></div>
              </div>
              
              <div className="space-y-1.5"><Label className="font-bold text-slate-600 flex items-center gap-1.5"><Mail size={14}/> Login Email *</Label><Input required type="email" value={userForm.email} onChange={e=>setUserForm({...userForm, email: e.target.value})} className="h-11 bg-slate-50"/></div>
              
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                      <Label className="font-bold text-slate-600 flex items-center gap-1.5"><ShieldCheck size={14}/> Assign Role *</Label>
                      <select required value={userForm.role} onChange={e=>setUserForm({...userForm, role: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold outline-none cursor-pointer">
                          <option value="">Select Role...</option>
                          {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                      </select>
                  </div>
                  <div className="space-y-1.5">
                      <Label className="font-bold text-slate-600 flex items-center gap-1.5"><Store size={14}/> Working Branch *</Label>
                      <select required value={userForm.branch_id} onChange={e=>setUserForm({...userForm, branch_id: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold outline-none cursor-pointer">
                          <option value="">Select Branch...</option>
                          {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <div className="space-y-1.5">
                      <Label className="font-bold text-slate-600 flex items-center gap-1.5"><Lock size={14}/> {editingUserId ? 'New Password' : 'Password *'}</Label>
                      <Input type="password" required={!editingUserId} minLength={8} value={userForm.password} onChange={e=>setUserForm({...userForm, password: e.target.value})} className="h-10 bg-white" placeholder="Min 8 chars" />
                  </div>
                  <div className="space-y-1.5">
                      <Label className="font-bold text-slate-600">Confirm Password {userForm.password && '*'}</Label>
                      <Input type="password" required={!!userForm.password} value={userForm.password_confirmation} onChange={e=>setUserForm({...userForm, password_confirmation: e.target.value})} className="h-10 bg-white" />
                  </div>
              </div>

              <div className="flex items-center gap-2">
                  <input type="checkbox" id="isActive" checked={userForm.is_active === 1} onChange={e=>setUserForm({...userForm, is_active: e.target.checked?1:0})} className="w-4 h-4 text-sky-600 rounded" />
                  <Label htmlFor="isActive" className="font-bold text-slate-700 cursor-pointer">Account is Active & Allowed to Login</Label>
              </div>

              <div className="pt-2 flex gap-3"><Button type="button" variant="outline" onClick={()=>setIsUserModalOpen(false)} className="flex-1 h-11 font-bold">Cancel</Button><Button type="submit" disabled={isSubmitting} className="flex-1 h-11 bg-sky-600 hover:bg-sky-700 text-white font-bold">{isSubmitting ? <Loader2 className="animate-spin h-5 w-5 mx-auto" /> : 'Save User'}</Button></div>
          </form>
        </DialogContent>
      </Dialog>

     {/* ================= ROLE/PERMISSIONS MODAL ================= */}
      <Dialog open={isRoleModalOpen} onOpenChange={setIsRoleModalOpen}>
        <DialogContent className="max-w-4xl w-[95vw] bg-slate-50 p-0 overflow-hidden border-0 shadow-2xl rounded-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="p-6 bg-slate-800 border-b border-slate-700 shrink-0">
            <DialogTitle className="text-xl font-black text-white">Manage Role Permissions</DialogTitle>
            <p className="text-slate-400 text-sm mt-1">Select which features this role can access in the system.</p>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar">
              {Object.keys(permissions).length > 0 ? (
                
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                      {Object.entries(permissions).map(([groupName, perms]: [string, any]) => (
                          <div key={groupName} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
                              
                            
                              <div className="bg-slate-100/60 border-b border-slate-200 px-5 py-3.5 flex items-center gap-2.5 shrink-0">
                                  <div className="w-2 h-2 rounded-full bg-sky-500 shadow-sm"></div>
                                  <h4 className="font-black text-slate-700 uppercase tracking-widest text-[12px]">
                                      {groupName.replace('_', ' ')}
                                  </h4>
                              </div>

                         
                              <div className="p-3 flex flex-col">
                                  {perms.map((p: any) => (
                                      <Label 
                                          key={p.id} 
                                          htmlFor={`p-${p.id}`} 
                                          className="flex items-center gap-3.5 cursor-pointer group p-2.5 rounded-lg hover:bg-sky-50/50 transition-colors w-full"
                                      >
                                  
                                          <div className="shrink-0 flex items-center justify-center">
                                              <input 
                                                  type="checkbox" 
                                                  id={`p-${p.id}`} 
                                                  checked={rolePermissions.includes(p.id)} 
                                                  onChange={() => togglePermission(p.id)} 
                                                  className="w-4 h-4 text-sky-600 bg-white border-slate-300 rounded focus:ring-sky-500 cursor-pointer" 
                                              />
                                          </div>
                                         
                                          <span className="text-[13px] font-semibold text-slate-600 group-hover:text-sky-700 transition-colors break-all leading-snug">
                                              {p.name}
                                          </span>
                                      </Label>
                                  ))}
                              </div>
                          </div>
                      ))}
                  </div>
              ) : (
                  <div className="flex flex-col justify-center items-center py-20 text-slate-500">
                      <ShieldCheck size={48} className="text-slate-300 mb-4" />
                      <p className="font-bold">No permissions found.</p>
                      <p className="text-sm">Please seed the database.</p>
                  </div>
              )}
          </div>
          
          <div className="p-5 bg-white border-t border-slate-200 flex justify-end gap-3 shrink-0">
              <Button type="button" variant="outline" onClick={() => setIsRoleModalOpen(false)} className="h-11 px-6 font-bold rounded-xl text-slate-600 hover:bg-slate-50">Cancel</Button>
              <Button type="button" onClick={handleRoleSubmit} disabled={isSubmitting} className="h-11 px-8 bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-md rounded-xl active:scale-95 transition-all flex items-center">
                  {isSubmitting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null} 
                  Save Permissions
              </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}