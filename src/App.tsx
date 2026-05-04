import { useEffect } from "react";
import { useStore } from "./store/useStore";
import { supabase } from "./lib/supabase";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Notifications from "./components/Notifications";
import Dashboard from "./views/Dashboard";
import BookingView from "./views/BookingView";
import CourtsView from "./views/CourtsView";
import PricingView from "./views/PricingView";
import ReportsView from "./views/ReportsView";
import SettingsView from "./views/SettingsView";
import SubscriptionView from "./views/SubscriptionView";
import WalkInModal from "./components/WalkInModal";
import AuthView from "./views/AuthView";

function ViewRenderer() {
  const { activeView } = useStore();
  switch (activeView) {
    case "dashboard": return <Dashboard />;
    case "booking": return <BookingView />;
    case "courts": return <CourtsView />;
    case "pricing": return <PricingView />;
    case "reports": return <ReportsView />;
    case "subscription": return <SubscriptionView />;
    case "settings": return <SettingsView />;
    default: return <Dashboard />;
  }
}

export default function App() {
  const { 
    initialize, 
    session, 
    setSession, 
    setUser, 
    setCurrentTenant 
  } = useStore();

  useEffect(() => {
    // Check active session on initial load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        supabase.from('tenants').select('*').eq('owner_id', session.user.id).single()
          .then(({ data }) => {
            if (data) setCurrentTenant({ id: data.id, name: data.name, subscriptionTier: data.subscription_tier || 'standard' });
          });
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        const { data } = await supabase.from('tenants').select('*').eq('owner_id', session.user.id).single();
        if (data) setCurrentTenant({ id: data.id, name: data.name, subscriptionTier: data.subscription_tier || 'standard' });
      } else {
        setCurrentTenant(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [setSession, setUser, setCurrentTenant]);

  // Fetch data only after tenant is available
  const tenantId = useStore(state => state.currentTenant?.id);
  
  useEffect(() => {
    if (tenantId) {
      initialize();
    }
  }, [tenantId, initialize]);

  if (!session) {
    return (
      <>
        <Notifications />
        <AuthView />
      </>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 font-['Inter',sans-serif]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-hidden">
          <ViewRenderer />
        </main>
      </div>

      {/* Global Walk-in Modal (accessible from TopBar) */}
      <WalkInModal />

      {/* Toast Notifications */}
      <Notifications />
    </div>
  );
}
