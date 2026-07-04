import { useState, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { UploadCloud, FileSpreadsheet, Download, AlertCircle, CheckCircle2, Loader2 } from "lucide-react"

export default function BulkImport() {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getAuthHeaders = (isMultipart = false) => ({
    headers: { 
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`, 
        ...(isMultipart ? { "Content-Type": "multipart/form-data" } : { Accept: "application/json" }) 
    }
  })

  const handleDownloadTemplate = async () => {
    try {
      const response = await axios.get(`/inventory/import-template`, {
        ...getAuthHeaders(),
        responseType: 'blob' // Important for downloading files
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'product_import_template.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success("Template downloaded successfully!")
    } catch (error) {
      toast.error("Failed to download template.")
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      if (selectedFile.type === "text/csv" || selectedFile.name.endsWith('.csv')) {
          setFile(selectedFile)
      } else {
          toast.error("Please select a valid CSV file.")
          if(fileInputRef.current) fileInputRef.current.value = ""
      }
    }
  }

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a CSV file first.")
      return
    }

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await axios.post(`/inventory/import-products`, formData, getAuthHeaders(true))
      toast.success(res.data.message || "Products imported successfully!")
      setFile(null)
      if(fileInputRef.current) fileInputRef.current.value = ""
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to import products. Check file format.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Bulk Import Products
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Add hundreds of products instantly using a CSV file.</p>
        </div>
        <Button onClick={handleDownloadTemplate} className="h-11 px-6 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-0 shadow-sm transition-all font-bold">
          <Download className="mr-2 h-5 w-5" /> Download CSV Template
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Instructions Panel */}
        <div className="md:col-span-1 space-y-4">
            <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl">
                <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-4"><AlertCircle size={18}/> Instructions</h3>
                <ul className="space-y-3 text-sm text-amber-700 font-medium">
                    <li className="flex items-start gap-2"><div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"/> Download the template first. Do not change the column headers.</li>
                    <li className="flex items-start gap-2"><div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"/> <b>Category, Brand, Unit:</b> If they don't exist in the system, they will be automatically created!</li>
                    <li className="flex items-start gap-2"><div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"/> Leave <b>SKU</b> or <b>Barcode</b> empty to auto-generate them.</li>
                    <li className="flex items-start gap-2"><div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"/> <b>Cost Price</b> & <b>Selling Price</b> must be numbers.</li>
                </ul>
            </div>
            
            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl">
                <h3 className="font-bold text-emerald-800 flex items-center gap-2 mb-2"><CheckCircle2 size={18}/> Pro Tip</h3>
                <p className="text-sm text-emerald-700 font-medium leading-relaxed">
                    This tool is for Standard Products. For products with variants (Sizes/Colors), please add them manually from the "Products" page to ensure correct stock tracking.
                </p>
            </div>
        </div>

        {/* Upload Area */}
        <div className="md:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex flex-col items-center justify-center">
            
            <div 
                className={`w-full max-w-md aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-all cursor-pointer ${file ? 'border-[#054451] bg-[#054451]/5' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}
                onClick={() => fileInputRef.current?.click()}
            >
                {file ? (
                    <>
                        <FileSpreadsheet size={48} className="text-[#054451] mb-4" />
                        <h4 className="text-lg font-bold text-slate-800 mb-1">{file.name}</h4>
                        <p className="text-sm text-slate-500 font-medium">{(file.size / 1024).toFixed(2)} KB</p>
                        <p className="text-xs text-[#054451] font-bold mt-4">Click to change file</p>
                    </>
                ) : (
                    <>
                        <UploadCloud size={48} className="text-slate-400 mb-4" />
                        <h4 className="text-lg font-bold text-slate-700 mb-1">Click to browse file</h4>
                        <p className="text-sm text-slate-500 font-medium">Only CSV format is supported</p>
                    </>
                )}
                <input 
                    type="file" 
                    accept=".csv" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                />
            </div>

            <Button 
                onClick={handleUpload} 
                disabled={!file || isUploading} 
                className="mt-8 h-12 w-full max-w-md text-md rounded-xl bg-[#054451] hover:bg-[#04333d] text-white shadow-lg transition-all"
            >
                {isUploading ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Importing Data...</>
                ) : (
                    "Upload and Import Products"
                )}
            </Button>
            
        </div>
      </div>
    </div>
  )
}