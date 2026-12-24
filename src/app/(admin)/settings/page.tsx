import { requireAdmin } from "@/lib/auth";
import SettingsForm from "@/components/settings-form";
export default async function SettingsPage(){
 const {supabase}=await requireAdmin();
 const {data}=await supabase.from("company_settings").select("*").eq("id",1).maybeSingle();
 return <><div className="topbar"><div><p className="muted text-sm">Konfigurasi dokumen</p><h1 className="text-3xl font-bold">Pengaturan Perusahaan</h1></div></div><SettingsForm initial={data}/></>;
}
