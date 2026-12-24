"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export default function LoginPage() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const sb=createClient();const {error}=await sb.auth.signInWithPassword({email,password});if(error){setError(error.message);setBusy(false);return;}const {data}=await sb.auth.getUser();if(data.user?.app_metadata?.role!=="admin"){await sb.auth.signOut();setError("Akun ini belum memiliki role admin.");setBusy(false);return;}router.replace("/dashboard");router.refresh();}
  return <main className="min-h-screen flex items-center justify-center p-5"><form onSubmit={submit} className="panel w-full max-w-md">
    <div className="text-sm font-bold tracking-widest text-blue-800">PT. BANGUNAN ABID SEJAHTERA</div><h1 className="text-2xl font-bold mt-2 mb-1">Masuk Invoice BAS</h1><p className="muted mb-6">Gunakan akun admin perusahaan.</p>
    <div className="field"><label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></div>
    <div className="field"><label>Password</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></div>
    {error&&<p className="text-red-700 text-sm mb-3">{error}</p>}<button className="btn w-full" disabled={busy}>{busy?"Memproses...":"Masuk"}</button>
  </form></main>;
}
