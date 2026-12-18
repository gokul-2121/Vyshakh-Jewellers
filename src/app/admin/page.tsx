import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  getAdminRateModuleData,
  getBusinessSettings,
  getCalculatorSettings,
  getPublishedProducts,
} from "@/lib/data";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export default async function AdminPage() {
  const supabase = await createServerSupabase();
  if (!supabase) {
    redirect("/admin/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("id, email, is_active")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) {
    redirect("/admin/login");
  }

  const [
    products,
    rateModuleData,
    businessSettings,
    calculatorSettings,
    { data: productEnquiries },
    { data: serviceEnquiries },
    { data: appointments },
    { data: repairJobs },
  ] = await Promise.all([
    getPublishedProducts(),
    getAdminRateModuleData(),
    getBusinessSettings(),
    getCalculatorSettings(),
    supabase
      .from("product_enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("service_enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("appointments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("repair_jobs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={profile.email}
      products={products}
      rateModuleData={rateModuleData}
      businessSettings={businessSettings}
      calculatorSettings={calculatorSettings}
      productEnquiries={productEnquiries || []}
      serviceEnquiries={serviceEnquiries || []}
      appointments={appointments || []}
      repairJobs={repairJobs || []}
    />
  );
}
