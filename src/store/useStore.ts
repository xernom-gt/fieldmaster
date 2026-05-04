import { create } from "zustand";
import { format } from "date-fns";
import { supabase } from "../lib/supabase";

export type Sport = "Badminton" | "Futsal" | "Basket" | "Tenis" | "Voli";
export type CourtStatus = "active" | "maintenance" | "closed";
export type BookingStatus = "confirmed" | "pending" | "checkedin" | "completed" | "cancelled";
export type PaymentMethod = "cash" | "qris" | "transfer" | "ewallet" | "deposit";
export type PaymentStatus = "paid" | "dp" | "unpaid";
export type UserRole = "owner" | "staff";
export type View = "dashboard" | "booking" | "courts" | "pricing" | "reports" | "subscription" | "settings";
export type SubscriptionTier = "standard" | "pro" | "max";

export interface Court {
  id: string;
  name: string;
  sport: Sport;
  status: CourtStatus;
  maintenanceNote?: string;
  pricePerHour: number;
  color: string;
}

export interface TimeSlot {
  courtId: string;
  date: string;
  hour: number; // 6-23
  isBlocked: boolean;
  bookingId?: string;
}


export interface Booking {
  id: string;
  courtId: string;
  memberId?: string;
  customerName: string;
  customerPhone: string;
  date: string;
  startHour: number;
  duration: number; // hours
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  paidAmount: number;
  notes?: string;
  createdAt: string;
  isWalkIn: boolean;
  checkInTime?: string;
  qrCode?: string;
}

export interface PricingRule {
  id: string;
  name: string;
  sport: Sport | "all";
  dayType: "weekday" | "weekend" | "holiday" | "all";
  startHour: number;
  endHour: number;
  memberType: "regular" | "community" | "all";
  pricePerHour: number;
}

export interface Notification {
  id: string;
  type: "success" | "warning" | "error" | "info";
  message: string;
  timestamp: string;
}

export interface Tenant {
  id: string;
  name: string;
  subscriptionTier: SubscriptionTier;
}

interface AppState {
  // Auth
  session: any | null;
  user: any | null;
  currentTenant: Tenant | null;
  setSession: (session: any | null) => void;
  setUser: (user: any | null) => void;
  setCurrentTenant: (tenant: Tenant | null) => void;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;

  currentRole: UserRole;
  currentUser: string;
  setRole: (role: UserRole) => void;

  // View
  activeView: View;
  setActiveView: (view: View) => void;

  // Selected Date
  selectedDate: string;
  setSelectedDate: (date: string) => void;

  // Courts
  courts: Court[];
  addCourt: (court: Omit<Court, "id">) => Promise<void>;
  updateCourt: (id: string, updates: Partial<Court>) => Promise<void>;
  deleteCourt: (id: string) => Promise<void>;
  toggleMaintenanceMode: (id: string, note?: string) => Promise<void>;

  // Bookings
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, "id" | "createdAt" | "qrCode">) => Promise<string>;
  updateBooking: (id: string, updates: Partial<Booking>) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;
  checkInBooking: (id: string) => Promise<void>;

  // Subscription
  getCourtLimit: () => number;
  canAddCourt: () => boolean;

  // Pricing
  pricingRules: PricingRule[];
  addPricingRule: (rule: Omit<PricingRule, "id">) => void;
  updatePricingRule: (id: string, updates: Partial<PricingRule>) => void;
  deletePricingRule: (id: string) => void;
  calculatePrice: (courtId: string, date: string, startHour: number, duration: number, memberType?: "regular" | "community") => number;

  // Notifications
  notifications: Notification[];
  addNotification: (notif: Omit<Notification, "id" | "timestamp">) => void;
  clearNotification: (id: string) => void;

  // UI State
  showWalkInModal: boolean;
  setShowWalkInModal: (v: boolean) => void;
  showBookingModal: boolean;
  setShowBookingModal: (v: boolean) => void;
  selectedSlot: { courtId: string; hour: number } | null;
  setSelectedSlot: (slot: { courtId: string; hour: number } | null) => void;
  selectedBooking: Booking | null;
  setSelectedBooking: (b: Booking | null) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;

  // Sync
  initialize: () => Promise<void>;
  fetchCourts: () => Promise<void>;
  fetchBookings: () => Promise<void>;
  fetchPricingRules: () => Promise<void>;
}

const generateId = () => crypto.randomUUID();

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#84cc16"];

const today = format(new Date(), "yyyy-MM-dd");

export const useStore = create<AppState>((set, get) => ({
  // Auth State
  session: null,
  user: null,
  currentTenant: null,
  setSession: (session) => set({ session }),
  setUser: (user) => set({ user }),
  setCurrentTenant: (tenant) => set({ currentTenant: tenant }),

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    
    // Fetch tenant for this user
    if (data.user) {
      const { data: tenantData } = await supabase.from('tenants').select('*').eq('owner_id', data.user.id).single();
      if (tenantData) {
        set({ currentTenant: { id: tenantData.id, name: tenantData.name, subscriptionTier: tenantData.subscription_tier || 'standard' } });
      }
    }
    return {};
  },

  register: async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } }
    });
    if (error) return { error: error.message };

    // Auto create tenant if user is created
    if (data.user) {
      const { data: newTenant } = await supabase.from('tenants').insert([{
        name: `GOR ${name}`,
        owner_id: data.user.id
      }]).select().single();

      if (newTenant) {
        set({ currentTenant: { id: newTenant.id, name: newTenant.name, subscriptionTier: 'standard' } });
      }
    }
    return {};
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, currentTenant: null, courts: [], bookings: [], pricingRules: [] });
  },

  currentRole: "owner",
  currentUser: "Admin GOR",
  setRole: (role) => set({ currentRole: role }),

  activeView: "dashboard",
  setActiveView: (view) => set({ activeView: view }),

  selectedDate: today,
  setSelectedDate: (date) => set({ selectedDate: date }),

  courts: [],
  addCourt: async (court) => {
    const id = generateId();
    const colorIndex = get().courts.length % COLORS.length;
    const newCourt = { ...court, id, color: COLORS[colorIndex] };
    
    set((s) => ({ courts: [...s.courts, newCourt] }));
    
    const tenantId = get().currentTenant?.id;
    if (!tenantId) return;

    const { error } = await supabase.from("courts").insert([{
      id,
      tenant_id: tenantId,
      name: court.name,
      sport: court.sport,
      status: court.status,
      price_per_hour: court.pricePerHour,
      color: COLORS[colorIndex]
    }]);

    if (error) {
      // Error logged silently for security
      get().addNotification({ type: "error", message: "Gagal menyimpan lapangan ke server." });
      set((s) => ({ courts: s.courts.filter(c => c.id !== id) }));
    } else {
      get().addNotification({ type: "success", message: `Lapangan "${court.name}" berhasil ditambahkan.` });
    }
  },
  updateCourt: async (id, updates) => {
    set((s) => ({ courts: s.courts.map((c) => (c.id === id ? { ...c, ...updates } : c)) }));
    
    const supabaseUpdates: any = {};
    if (updates.name) supabaseUpdates.name = updates.name;
    if (updates.sport) supabaseUpdates.sport = updates.sport;
    if (updates.status) supabaseUpdates.status = updates.status;
    if (updates.pricePerHour) supabaseUpdates.price_per_hour = updates.pricePerHour;
    if (updates.color) supabaseUpdates.color = updates.color;
    if (updates.maintenanceNote !== undefined) supabaseUpdates.maintenance_note = updates.maintenanceNote;

    const { error } = await supabase.from("courts").update(supabaseUpdates).eq("id", id);
    if (error) {
      // Error logged silently for security
      get().fetchCourts();
    }
  },
  deleteCourt: async (id) => {
    const court = get().courts.find((c) => c.id === id);
    set((s) => ({ courts: s.courts.filter((c) => c.id !== id) }));
    
    const { error } = await supabase.from("courts").delete().eq("id", id);
    if (error) {
      // Error logged silently for security
      get().fetchCourts();
    } else {
      get().addNotification({ type: "info", message: `Lapangan "${court?.name}" dihapus.` });
    }
  },
  toggleMaintenanceMode: async (id, note) => {
    const court = get().courts.find((c) => c.id === id);
    if (!court) return;
    const newStatus: CourtStatus = court.status === "maintenance" ? "active" : "maintenance";
    await get().updateCourt(id, { status: newStatus, maintenanceNote: newStatus === "maintenance" ? note : undefined });
    get().addNotification({ type: newStatus === "maintenance" ? "warning" : "success", message: `${court.name} ${newStatus === "maintenance" ? "masuk mode maintenance." : "aktif kembali."}` });
  },

  bookings: [],
  addBooking: async (booking) => {
    const id = generateId();
    const newBooking = {
      ...booking,
      id,
      createdAt: new Date().toISOString(),
      qrCode: `QR-${id}`
    };

    // Optimistic update
    set((s) => ({ bookings: [...s.bookings, newBooking as Booking] }));

    const tenantId = get().currentTenant?.id;
    if (!tenantId) return "";

    const { error } = await supabase.from("bookings").insert([{
      id,
      tenant_id: tenantId,
      court_id: booking.courtId,
      member_id: booking.memberId,
      customer_name: booking.customerName,
      customer_phone: booking.customerPhone,
      date: booking.date,
      start_hour: booking.startHour,
      duration: booking.duration,
      status: booking.status,
      payment_method: booking.paymentMethod,
      payment_status: booking.paymentStatus,
      total_amount: booking.totalAmount,
      paid_amount: booking.paidAmount,
      notes: booking.notes,
      is_walk_in: booking.isWalkIn,
      qr_code: `QR-${id}`
    }]);

    if (error) {
      // Error logged silently for security
      get().addNotification({ type: "error", message: "Gagal menyimpan booking ke server." });
      // Rollback
      set((s) => ({ bookings: s.bookings.filter(b => b.id !== id) }));
      return "";
    }

    get().addNotification({ type: "success", message: `Booking "${booking.customerName}" berhasil dibuat.` });
    return id;
  },
  updateBooking: async (id, updates) => {
    // Optimistic update
    set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...updates } : b)) }));

    // Map camelCase to snake_case for Supabase
    const supabaseUpdates: any = {};
    if (updates.courtId) supabaseUpdates.court_id = updates.courtId;
    if (updates.memberId) supabaseUpdates.member_id = updates.memberId;
    if (updates.customerName) supabaseUpdates.customer_name = updates.customerName;
    if (updates.customerPhone) supabaseUpdates.customer_phone = updates.customerPhone;
    if (updates.date) supabaseUpdates.date = updates.date;
    if (updates.startHour) supabaseUpdates.start_hour = updates.startHour;
    if (updates.duration) supabaseUpdates.duration = updates.duration;
    if (updates.status) supabaseUpdates.status = updates.status;
    if (updates.paymentMethod) supabaseUpdates.payment_method = updates.paymentMethod;
    if (updates.paymentStatus) supabaseUpdates.payment_status = updates.paymentStatus;
    if (updates.totalAmount !== undefined) supabaseUpdates.total_amount = updates.totalAmount;
    if (updates.paidAmount !== undefined) supabaseUpdates.paid_amount = updates.paidAmount;
    if (updates.notes) supabaseUpdates.notes = updates.notes;
    if (updates.isWalkIn !== undefined) supabaseUpdates.is_walk_in = updates.isWalkIn;
    if (updates.checkInTime) supabaseUpdates.check_in_time = updates.checkInTime;
    if (updates.qrCode) supabaseUpdates.qr_code = updates.qrCode;

    const { error } = await supabase.from("bookings").update(supabaseUpdates).eq("id", id);
    if (error) {
      // Error logged silently for security
      get().addNotification({ type: "error", message: "Gagal memperbarui data di server." });
      // We could fetch again to sync back
      get().fetchBookings();
    }
  },
  cancelBooking: async (id) => {
    await get().updateBooking(id, { status: "cancelled" });
    get().addNotification({ type: "warning", message: "Booking dibatalkan." });
  },
  checkInBooking: async (id) => {
    await get().updateBooking(id, { status: "checkedin", checkInTime: new Date().toISOString() });
    get().addNotification({ type: "success", message: "Check-in berhasil!" });
  },

  // Subscription Tier Helpers
  getCourtLimit: () => {
    const tier = get().currentTenant?.subscriptionTier || 'standard';
    if (tier === 'standard') return 3;
    if (tier === 'pro') return 10;
    return 999; // max = unlimited
  },
  canAddCourt: () => {
    return get().courts.length < get().getCourtLimit();
  },


  pricingRules: [],
  addPricingRule: async (rule) => {
    const id = generateId();
    set((s) => ({ pricingRules: [...s.pricingRules, { ...rule, id }] }));
    
    const tenantId = get().currentTenant?.id;
    if (!tenantId) return;

    const { error } = await supabase.from("pricing_rules").insert([{
      id,
      tenant_id: tenantId,
      name: rule.name,
      sport: rule.sport,
      day_type: rule.dayType,
      start_hour: rule.startHour,
      end_hour: rule.endHour,
      member_type: rule.memberType,
      price_per_hour: rule.pricePerHour
    }]);

    if (error) {
      // Error logged silently for security
      get().fetchPricingRules();
    }
  },
  updatePricingRule: async (id, updates) => {
    set((s) => ({ pricingRules: s.pricingRules.map((p) => (p.id === id ? { ...p, ...updates } : p)) }));
    
    const supabaseUpdates: any = {};
    if (updates.name) supabaseUpdates.name = updates.name;
    if (updates.sport) supabaseUpdates.sport = updates.sport;
    if (updates.dayType) supabaseUpdates.day_type = updates.dayType;
    if (updates.startHour) supabaseUpdates.start_hour = updates.startHour;
    if (updates.endHour) supabaseUpdates.end_hour = updates.endHour;
    if (updates.memberType) supabaseUpdates.member_type = updates.memberType;
    if (updates.pricePerHour) supabaseUpdates.price_per_hour = updates.pricePerHour;

    const { error } = await supabase.from("pricing_rules").update(supabaseUpdates).eq("id", id);
    if (error) {
      // Error logged silently for security
      get().fetchPricingRules();
    }
  },
  deletePricingRule: async (id) => {
    set((s) => ({ pricingRules: s.pricingRules.filter((p) => p.id !== id) }));
    const { error } = await supabase.from("pricing_rules").delete().eq("id", id);
    if (error) {
      // Error logged silently for security
      get().fetchPricingRules();
    }
  },
  calculatePrice: (courtId, date, startHour, duration, memberType = "regular") => {
    const court = get().courts.find((c) => c.id === courtId);
    if (!court) return 0;
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const rules = get().pricingRules;
    let totalPrice = 0;
    for (let h = startHour; h < startHour + duration; h++) {
      const matchedRule = rules.find((r) => {
        const sportMatch = r.sport === "all" || r.sport === court.sport;
        const dayMatch = r.dayType === "all" || (r.dayType === "weekend" && isWeekend) || (r.dayType === "weekday" && !isWeekend);
        const hourMatch = h >= r.startHour && h < r.endHour;
        const memberMatch = r.memberType === "all" || r.memberType === memberType;
        return sportMatch && dayMatch && hourMatch && memberMatch;
      });
      totalPrice += matchedRule ? matchedRule.pricePerHour : court.pricePerHour;
    }
    return totalPrice;
  },

  notifications: [],
  addNotification: (notif) => {
    const id = generateId();
    set((s) => ({ notifications: [{ ...notif, id, timestamp: new Date().toISOString() }, ...s.notifications.slice(0, 9)] }));
    setTimeout(() => get().clearNotification(id), 5000);
  },
  clearNotification: (id) => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

  showWalkInModal: false,
  setShowWalkInModal: (v) => set({ showWalkInModal: v }),
  showBookingModal: false,
  setShowBookingModal: (v) => set({ showBookingModal: v }),
  selectedSlot: null,
  setSelectedSlot: (slot) => set({ selectedSlot: slot }),
  selectedBooking: null,
  setSelectedBooking: (b) => set({ selectedBooking: b }),
  sidebarCollapsed: false,
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

  // Sync Implementations
  initialize: async () => {
    await Promise.all([
      get().fetchCourts(),
      get().fetchBookings(),
      get().fetchPricingRules(),
    ]);
  },

  fetchCourts: async () => {
    const tenantId = get().currentTenant?.id;
    if (!tenantId) {
      set({ courts: [] });
      return;
    }
    const { data, error } = await supabase.from("courts").select("*").eq("tenant_id", tenantId).order("name");
    if (!error && data) {
      const mapped = data.map(c => ({
        id: c.id,
        name: c.name,
        sport: c.sport,
        status: c.status,
        pricePerHour: c.price_per_hour,
        color: c.color,
        maintenanceNote: c.maintenance_note
      }));
      set({ courts: mapped as Court[] });
    }
  },

  fetchBookings: async () => {
    const tenantId = get().currentTenant?.id;
    if (!tenantId) {
      set({ bookings: [] });
      return;
    }
    const { data, error } = await supabase.from("bookings").select("*").eq("tenant_id", tenantId);
    if (!error && data) {
      const mapped = data.map(b => ({
        id: b.id,
        courtId: b.court_id,
        memberId: b.member_id,
        customerName: b.customer_name,
        customerPhone: b.customer_phone,
        date: b.date,
        startHour: b.start_hour,
        duration: b.duration,
        status: b.status,
        paymentMethod: b.payment_method,
        paymentStatus: b.payment_status,
        totalAmount: b.total_amount,
        paidAmount: b.paid_amount,
        notes: b.notes,
        isWalkIn: b.is_walk_in,
        checkInTime: b.check_in_time,
        qrCode: b.qr_code,
        createdAt: b.created_at
      }));
      set({ bookings: mapped as Booking[] });
    }
  },

  fetchPricingRules: async () => {
    const tenantId = get().currentTenant?.id;
    if (!tenantId) {
      set({ pricingRules: [] });
      return;
    }
    const { data, error } = await supabase.from("pricing_rules").select("*").eq("tenant_id", tenantId);
    if (!error && data) {
      const mapped = data.map(p => ({
        id: p.id,
        name: p.name,
        sport: p.sport,
        dayType: p.day_type,
        startHour: p.start_hour,
        endHour: p.end_hour,
        memberType: p.member_type,
        pricePerHour: p.price_per_hour
      }));
      set({ pricingRules: mapped as PricingRule[] });
    }
  },
}));
