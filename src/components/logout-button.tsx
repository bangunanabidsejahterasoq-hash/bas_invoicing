"use client";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
export default function LogoutButton(){const router=useRouter();return <button className="navlink w-full text-left" onClick={async()=>{await createClient().auth.signOut();router.replace("/login");router.refresh();}}>Keluar</button>}
