"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  Copy,
  ExternalLink,
  Link2,
  LogOut,
  Save,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";

type BusinessProfile = {
  businessName: string;
  ownerName: string;
  businessType: string;
  phone: string;
  email: string;
  plan: string;
};

const emptyProfile: BusinessProfile = {
  businessName: "",
  ownerName: "",
  businessType: "Freelancer",
  phone: "",
  email: "",
  plan: "Free",
};

export default function SettingsPage() {
  const router = useRouter();

  const [profile, setProfile] =
    useState<BusinessProfile>(emptyProfile);

  const [businessId, setBusinessId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setLoading(false);
        return;
      }

      setBusinessId(user.uid);

      try {
        const businessDocument = await getDoc(
          doc(db, "businesses", user.uid)
        );

        if (businessDocument.exists()) {
          setProfile({
            ...emptyProfile,
            ...(businessDocument.data() as BusinessProfile),
            email: user.email || "",
          });
        } else {
          setProfile({
            ...emptyProfile,
            email: user.email || "",
          });
        }
      } catch (error) {
        console.error("Unable to load business profile:", error);
        toast.error("Unable to load business profile");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const enquiryLink = useMemo(() => {
    if (!businessId || typeof window === "undefined") {
      return "";
    }

    return `${window.location.origin}/enquiry?businessId=${businessId}`;
  }, [businessId]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const user = auth.currentUser;

    if (!user) {
      toast.error("Please sign in again.");
      return;
    }

    const cleanedPhone = profile.phone.replace(/\D/g, "");

    if (cleanedPhone.length < 10) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    setSaving(true);

    try {
      await setDoc(
        doc(db, "businesses", user.uid),
        {
          businessId: user.uid,
          businessName: profile.businessName.trim(),
          ownerName: profile.ownerName.trim(),
          businessType: profile.businessType,
          phone: cleanedPhone,
          email: user.email || profile.email,
          plan: profile.plan || "Free",
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      toast.success("Business profile updated");
    } catch (error) {
      console.error("Unable to save profile:", error);
      toast.error("Unable to update business profile");
    } finally {
      setSaving(false);
    }
  };

  const copyEnquiryLink = async () => {
    if (!enquiryLink) {
      toast.error("Enquiry link is not available");
      return;
    }

    try {
      await navigator.clipboard.writeText(enquiryLink);
      toast.success("Public enquiry link copied");
    } catch {
      toast.error("Unable to copy the link");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const inputClass =
    "w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 text-slate-900 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100";

  return (
    <ProtectedRoute>
      <main className="flex min-h-screen bg-[#fff7ed]">
        <Sidebar />

        <section className="min-w-0 flex-1">
          <Topbar user={auth.currentUser} />

          <div className="space-y-8 p-4 sm:p-6 lg:p-8">
            <section className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-xl shadow-orange-100/60 sm:p-8">
              <p className="text-sm font-extrabold uppercase tracking-widest text-orange-500">
                Business Settings
              </p>

              <h1 className="mt-2 text-3xl font-black text-[#2e1065]">
                Manage Your Workspace
              </h1>

              <p className="mt-3 text-slate-500">
                Update your business details and share your public
                enquiry form with customers.
              </p>

              {loading ? (
                <div className="mt-8 space-y-4">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="h-16 animate-pulse rounded-2xl bg-orange-50"
                    />
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={handleSave}
                  className="mt-8 grid gap-5 md:grid-cols-2"
                >
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#3b0764]">
                      Business Name
                    </label>

                    <input
                      required
                      name="businessName"
                      value={profile.businessName}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#3b0764]">
                      Owner Name
                    </label>

                    <input
                      required
                      name="ownerName"
                      value={profile.ownerName}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#3b0764]">
                      Business Type
                    </label>

                    <select
                      name="businessType"
                      value={profile.businessType}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option>Freelancer</option>
                      <option>Agency</option>
                      <option>Restaurant</option>
                      <option>Gym</option>
                      <option>Salon</option>
                      <option>Clinic</option>
                      <option>Startup</option>
                      <option>Retail Business</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#3b0764]">
                      Phone Number
                    </label>

                    <input
                      required
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-bold text-[#3b0764]">
                      Account Email
                    </label>

                    <input
                      disabled
                      value={profile.email}
                      className={`${inputClass} cursor-not-allowed opacity-60`}
                    />
                  </div>

                  <div className="rounded-2xl bg-purple-50 p-5 md:col-span-2">
                    <p className="text-sm font-bold text-purple-600">
                      Current Plan
                    </p>

                    <p className="mt-2 text-2xl font-black text-[#3b0764]">
                      {profile.plan || "Free"}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white transition hover:bg-[#6d28d9] disabled:opacity-60 md:col-span-2"
                  >
                    <Save size={19} />
                    {saving
                      ? "Saving Changes..."
                      : "Save Business Profile"}
                  </button>
                </form>
              )}
            </section>

            <section className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-xl shadow-orange-100/60 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <Link2 size={27} />
                </div>

                <div>
                  <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                    Customer Access
                  </p>

                  <h2 className="mt-2 text-2xl font-black text-[#2e1065]">
                    Public Enquiry Link
                  </h2>

                  <p className="mt-2 text-slate-500">
                    Share this link through your website, WhatsApp,
                    Instagram, email, or QR code. Customer enquiries
                    will appear automatically in your Leads page.
                  </p>
                </div>
              </div>

              <div className="mt-7 rounded-2xl border border-orange-100 bg-[#fff7ed] p-4">
                <p className="break-all text-sm font-semibold text-slate-600">
                  {enquiryLink || "Generating enquiry link..."}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={copyEnquiryLink}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-6 py-3 font-black text-white transition hover:bg-orange-600"
                >
                  <Copy size={19} />
                  Copy Enquiry Link
                </button>

                {enquiryLink && (
                  <a
                    href={enquiryLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-2xl border border-purple-200 bg-purple-50 px-6 py-3 font-black text-[#7c3aed] transition hover:bg-purple-100"
                  >
                    <ExternalLink size={19} />
                    Open Public Form
                  </a>
                )}
              </div>
            </section>

            <section className="rounded-[2rem] border border-red-100 bg-white p-6 shadow-xl shadow-red-100/50 sm:p-8">
              <p className="text-sm font-black uppercase tracking-widest text-red-500">
                Account Access
              </p>

              <h2 className="mt-2 text-2xl font-black text-[#2e1065]">
                Sign Out
              </h2>

              <p className="mt-2 text-slate-500">
                Sign out safely when using a shared or public computer.
              </p>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-6 flex items-center gap-2 rounded-2xl bg-[#3b0764] px-6 py-3 font-bold text-white transition hover:bg-[#581c87]"
              >
                <LogOut size={19} />
                Logout
              </button>
            </section>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}