"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_ACCIDENTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_BOOKINGS,
  INITIAL_BUSES,
  INITIAL_CANCELLED_TICKETS,
  INITIAL_LIVE_TRACKING,
  INITIAL_MAINTENANCE,
  INITIAL_PASSENGER_BOOKINGS,
  INITIAL_PETROL_LOGS,
  INITIAL_REFUND_TICKETS,
  INITIAL_REPAIRS,
  INITIAL_ROUTES,
  INITIAL_STAFF,
  INITIAL_USERS,
} from "./seedData";
import {
  AccidentRecord,
  BusBooking,
  BusVehicle,
  CancelledTicket,
  DailyRoute,
  LiveBusTracking,
  MaintenanceRecord,
  PassengerBooking,
  PetrolLog,
  RefundTicket,
  RepairRecord,
  StaffProfile,
  TravelAnnouncement,
  UserAccount,
  UserRole,
} from "./types";

interface RegisterInput {
  id: string;
  password: string;
  name: string;
  role: UserRole;
  phone: string;
  email: string;
  city: string;
}

interface AppState {
  users: UserAccount[];
  currentUser: UserAccount | null;
  buses: BusVehicle[];
  maintenance: MaintenanceRecord[];
  repairs: RepairRecord[];
  accidents: AccidentRecord[];
  petrolLogs: PetrolLog[];
  routes: DailyRoute[];
  bookings: BusBooking[];
  passengerBookings: PassengerBooking[];
  cancelledTickets: CancelledTicket[];
  refundTickets: RefundTicket[];
  liveTracking: LiveBusTracking[];
  announcements: TravelAnnouncement[];
  staff: StaffProfile[];
  driverLogs: Record<string, { id: string; sender: string; text: string; time: string }[]>;
  customerCareChats: Record<
    string,
    { id: string; from: "care" | "driver"; senderName: string; text: string; time: string }[]
  >;
}

interface AppContextValue extends AppState {
  hydrated: boolean;
  lastSavedMessage: string | null;
  sendDriverDispatch: (busNumber: string, driverName: string, text: string) => void;
  sendCustomerCareMessage: (
    busNumber: string,
    driverName: string,
    text: string,
    senderMode?: "care" | "driver"
  ) => void;
  updateStaffProfile: (
    staffId: string,
    updates: Pick<StaffProfile, "phone" | "email" | "city" | "address" | "bloodGroup" | "emergencyContact">
  ) => void;
  login: (userId: string, password: string) => { ok: boolean; message: string };
  register: (input: RegisterInput) => { ok: boolean; message: string };
  logout: () => void;
  approveUser: (userId: string) => void;
  rejectUser: (userId: string) => void;
  purchaseBus: (bus: Omit<BusVehicle, "status">) => void;
  sellBus: (busNumber: string, buyerName: string, soldPrice: number) => void;
  addMaintenance: (record: Omit<MaintenanceRecord, "id">) => void;
  toggleMaintenanceStatus: (id: string) => void;
  addRepair: (record: Omit<RepairRecord, "id">) => void;
  resolveRepair: (id: string) => void;
  reportAccident: (record: Omit<AccidentRecord, "id">) => void;
  addPetrolLog: (record: Omit<PetrolLog, "id">) => void;
  addRoute: (route: Omit<DailyRoute, "id">) => void;
  updateRoute: (id: string, updates: Partial<Omit<DailyRoute, "id">>) => void;
  deleteRoute: (id: string) => void;
  addPassengerBooking: (booking: Omit<PassengerBooking, "pnr" | "bookedAt" | "status">) => void;
  togglePassengerBookingStatus: (pnr: string) => void;
  deletePassengerBooking: (pnr: string) => void;
  processRefund: (refundId: string) => void;
  advanceBusTracking: (busNumber: string) => void;
  tickLivePositions: () => void;
  addAnnouncement: (ann: Omit<TravelAnnouncement, "id" | "createdAt" | "createdBy">) => void;
  toggleAnnouncement: (id: string) => void;
  deleteAnnouncement: (id: string) => void;
  markSalaryPaid: (staffId: string) => void;
  updateStaffAccount: (
    staffId: string,
    updates: Pick<StaffProfile, "bankName" | "accountNumber" | "ifscCode" | "upiId" | "accountStatus">
  ) => void;
  verifyStaffDocument: (staffId: string, docName: string, docNumber?: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "apple_travellers_state_v6";

const DEFAULT_STATE: AppState = {
  users: INITIAL_USERS,
  currentUser: null,
  buses: INITIAL_BUSES,
  maintenance: INITIAL_MAINTENANCE,
  repairs: INITIAL_REPAIRS,
  accidents: INITIAL_ACCIDENTS,
  petrolLogs: INITIAL_PETROL_LOGS,
  routes: INITIAL_ROUTES,
  bookings: INITIAL_BOOKINGS,
  passengerBookings: INITIAL_PASSENGER_BOOKINGS,
  cancelledTickets: INITIAL_CANCELLED_TICKETS,
  refundTickets: INITIAL_REFUND_TICKETS,
  liveTracking: INITIAL_LIVE_TRACKING,
  announcements: INITIAL_ANNOUNCEMENTS,
  staff: INITIAL_STAFF,
  driverLogs: {},
  customerCareChats: {
    "MH-01-AT-1024": [
      {
        id: "cc-1",
        from: "care",
        senderName: "Chalisgaon Customer Care",
        text: "Namaste Rajesh ji, 2 passengers from Chalisgaon Bus Stand boarded at Bay 01. Safe journey toward Delhi!",
        time: "04:05 PM",
      },
      {
        id: "cc-2",
        from: "driver",
        senderName: "Rajesh Sharma",
        text: "Copy Chalisgaon Desk. All 41 passengers seated, AC cooling normal. Crossing Indore Bypass smoothly.",
        time: "08:20 PM",
      },
    ],
    "DL-01-AT-2045": [
      {
        id: "cc-3",
        from: "care",
        senderName: "Chalisgaon Customer Care",
        text: "Mahesh ji, please confirm dinner halt timing before Nagpur for Kolkata passengers.",
        time: "07:45 PM",
      },
    ],
  },
};

const AppContext = createContext<AppContextValue | null>(null);

function persistState(next: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function AppleTravellersProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [lastSavedMessage, setLastSavedMessage] = useState<string | null>(null);

  const notifySaved = (msg: string) => {
    setLastSavedMessage(msg);
    setTimeout(() => {
      setLastSavedMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const commitState = (updater: (prev: AppState) => AppState, savedMsg?: string) => {
    setState((prev) => {
      const next = updater(prev);
      persistState(next);
      return next;
    });
    if (savedMsg) notifySaved(savedMsg);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppState>;
        setState({ ...DEFAULT_STATE, ...parsed });
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const login = (userId: string, password: string) => {
    const cleanId = userId.trim().toUpperCase();
    const user = state.users.find((u) => u.id.toUpperCase() === cleanId);
    if (!user) {
      return { ok: false, message: "User ID not found. Please check your ID or register." };
    }
    if (user.password !== password) {
      return { ok: false, message: "Incorrect password. Please try again." };
    }
    if (user.status === "pending") {
      return {
        ok: false,
        message:
          "Your User ID is pending Manager approval. Only an approved Manager can activate your account.",
      };
    }
    if (user.status === "rejected") {
      return {
        ok: false,
        message: "Your registration request was declined by the Manager.",
      };
    }
    setState((prev) => ({ ...prev, currentUser: user }));
    return { ok: true, message: "Welcome to Apple Travellers." };
  };

  const register = (input: RegisterInput) => {
    const cleanId = input.id.trim().toUpperCase();
    if (!cleanId || !input.password.trim() || !input.name.trim()) {
      return { ok: false, message: "User ID, Name, and Password are required." };
    }
    const exists = state.users.some((u) => u.id.toUpperCase() === cleanId);
    if (exists) {
      return { ok: false, message: `User ID "${cleanId}" is already registered.` };
    }
    const newUser: UserAccount = {
      id: cleanId,
      password: input.password,
      name: input.name.trim(),
      role: input.role,
      status: "pending",
      phone: input.phone.trim() || "+91 98000 00000",
      email: input.email.trim() || `${cleanId.toLowerCase()}@appletravellers.in`,
      city: input.city.trim() || "Mumbai",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
    }));
    return {
      ok: true,
      message: `Registration submitted for ${cleanId} (${input.role}). Awaiting Manager approval before you can sign in.`,
    };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
  };

  const approveUser = (userId: string) => {
    if (state.currentUser?.role !== "Manager") return;
    setState((prev) => {
      const target = prev.users.find((u) => u.id === userId);
      const updatedUsers = prev.users.map((u) =>
        u.id === userId ? { ...u, status: "approved" as const } : u
      );
      const hasStaff = prev.staff.some((s) => s.userId === userId);
      let updatedStaff = prev.staff;
      if (target && !hasStaff) {
        const baseSalaryByRole: Record<UserRole, number> = {
          Manager: 75000,
          Accountant: 48000,
          Driver: 30000,
          Cleaner: 18000,
        };
        updatedStaff = [
          ...prev.staff,
          {
            staffId: `STF-${String(prev.staff.length + 1).padStart(3, "0")}`,
            userId: target.id,
            name: target.name,
            role: target.role,
            phone: target.phone,
            email: target.email,
            city: target.city,
            address: `${target.city}, India`,
            bloodGroup: "O+",
            emergencyContact: "Pending Update",
            joiningDate: new Date().toISOString().slice(0, 10),
            baseSalary: baseSalaryByRole[target.role],
            allowances: 3000,
            deductions: 500,
            paymentStatus: "Pending",
            lastPaidDate: "New Joiner",
            bankName: "Pending Setup",
            accountNumber: "Pending",
            ifscCode: "Pending",
            upiId: "Pending",
            panNumber: "Pending",
            accountStatus: "Pending",
            documents: [
              { name: "Aadhaar Card", docNumber: "Pending Upload", status: "Pending", updatedAt: new Date().toISOString().slice(0, 10) },
              { name: "PAN Card", docNumber: "Pending Upload", status: "Pending", updatedAt: new Date().toISOString().slice(0, 10) },
              ...(target.role === "Driver"
                ? [{ name: "Heavy Vehicle Driving License", docNumber: "Pending Upload", status: "Pending" as const, updatedAt: new Date().toISOString().slice(0, 10) }]
                : []),
              { name: "Police Verification", docNumber: "Pending Upload", status: "Missing", updatedAt: new Date().toISOString().slice(0, 10) },
            ],
          },
        ];
      }
      return { ...prev, users: updatedUsers, staff: updatedStaff };
    });
  };

  const rejectUser = (userId: string) => {
    if (state.currentUser?.role !== "Manager") return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, status: "rejected" as const } : u
      ),
    }));
  };

  const purchaseBus = (bus: Omit<BusVehicle, "status">) => {
    setState((prev) => ({
      ...prev,
      buses: [{ ...bus, status: "Active" }, ...prev.buses],
    }));
  };

  const sellBus = (busNumber: string, buyerName: string, soldPrice: number) => {
    setState((prev) => ({
      ...prev,
      buses: prev.buses.map((b) =>
        b.busNumber === busNumber
          ? {
              ...b,
              status: "Sold",
              buyerName,
              soldPrice,
              soldDate: new Date().toISOString().slice(0, 10),
              assignedDriver: "Unassigned",
            }
          : b
      ),
    }));
  };

  const addMaintenance = (record: Omit<MaintenanceRecord, "id">) => {
    setState((prev) => ({
      ...prev,
      maintenance: [
        { ...record, id: `MNT-${100 + prev.maintenance.length + 1}` },
        ...prev.maintenance,
      ],
    }));
  };

  const toggleMaintenanceStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      maintenance: prev.maintenance.map((m) =>
        m.id === id
          ? { ...m, status: m.status === "Completed" ? "Scheduled" : "Completed" }
          : m
      ),
    }));
  };

  const addRepair = (record: Omit<RepairRecord, "id">) => {
    setState((prev) => ({
      ...prev,
      repairs: [
        { ...record, id: `REP-${200 + prev.repairs.length + 1}` },
        ...prev.repairs,
      ],
    }));
  };

  const resolveRepair = (id: string) => {
    setState((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) =>
        r.id === id ? { ...r, status: "Resolved" } : r
      ),
    }));
  };

  const reportAccident = (record: Omit<AccidentRecord, "id">) => {
    setState((prev) => ({
      ...prev,
      accidents: [
        { ...record, id: `ACC-${300 + prev.accidents.length + 1}` },
        ...prev.accidents,
      ],
    }));
  };

  const addPetrolLog = (record: Omit<PetrolLog, "id">) => {
    setState((prev) => ({
      ...prev,
      petrolLogs: [
        { ...record, id: `FUEL-${400 + prev.petrolLogs.length + 1}` },
        ...prev.petrolLogs,
      ],
    }));
  };

  const addRoute = (route: Omit<DailyRoute, "id">) => {
    if (state.currentUser?.role !== "Manager") return;
    setState((prev) => ({
      ...prev,
      routes: [
        { ...route, id: `RT-${String(prev.routes.length + 1).padStart(2, "0")}` },
        ...prev.routes,
      ],
    }));
  };

  const updateRoute = (id: string, updates: Partial<Omit<DailyRoute, "id">>) => {
    if (state.currentUser?.role !== "Manager") return;
    commitState(
      (prev) => ({
        ...prev,
        routes: prev.routes.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      }),
      "Route changes saved"
    );
  };

  const deleteRoute = (id: string) => {
    if (state.currentUser?.role !== "Manager") return;
    commitState(
      (prev) => ({
        ...prev,
        routes: prev.routes.filter((r) => r.id !== id),
      }),
      "Route deleted and saved"
    );
  };

  const sendDriverDispatch = (busNumber: string, driverName: string, text: string) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    commitState(
      (prev) => ({
        ...prev,
        driverLogs: {
          ...prev.driverLogs,
          [busNumber]: [
            ...(prev.driverLogs[busNumber] || []),
            {
              id: `${Date.now()}-out`,
              sender: `${prev.currentUser?.name || "Control Room"} (${prev.currentUser?.role || "Staff"})`,
              text: text.trim(),
              time: now,
            },
            {
              id: `${Date.now()}-ack`,
              sender: `${driverName} (Driver)`,
              text: "Copy that. Received at coach cabin.",
              time: now,
            },
          ],
        },
      }),
      `Dispatch sent to ${driverName} & saved`
    );
  };

  const sendCustomerCareMessage = (
    busNumber: string,
    driverName: string,
    text: string,
    senderMode: "care" | "driver" = "care"
  ) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const now = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const newMsg = {
      id: `${Date.now()}-cc`,
      from: senderMode,
      senderName:
        senderMode === "care"
          ? `Chalisgaon Customer Care (${state.currentUser?.name || "Desk"})`
          : driverName,
      text: cleanText,
      time: now,
    };

    const lower = cleanText.toLowerCase();
    const speedMatch = lower.match(/(?:speed|set|at|to)\s*(\d{1,3})|(\d{1,3})\s*km/);
    const explicitSpeed = speedMatch ? Number(speedMatch[1] || speedMatch[2]) : null;

    commitState((prev) => {
      let updatedTracking = prev.liveTracking;
      let replyText = `Understood, Chalisgaon Desk. Following instruction: "${cleanText}" right away.`;

      if (senderMode === "care") {
        const currentTrack = prev.liveTracking.find((t) => t.busNumber === busNumber);
        const currentSpeed = currentTrack?.speedKmh ?? 72;

        if (explicitSpeed !== null && !Number.isNaN(explicitSpeed)) {
          const clamped = Math.max(0, Math.min(110, explicitSpeed));
          const nextStatus: "Moving" | "Halted" = clamped === 0 ? "Halted" : "Moving";
          updatedTracking = prev.liveTracking.map((t) =>
            t.busNumber === busNumber
              ? { ...t, speedKmh: clamped, status: nextStatus, lastPing: "Just now" }
              : t
          );
          replyText =
            clamped === 0
              ? "Copy Chalisgaon Desk! Halting coach now (Speed: 0 km/h, Status: Halted)."
              : `Copy Chalisgaon Desk! Adjusting cruise speed to ${clamped} km/h (${nextStatus}).`;
        } else if (/\b(halt|stop|pause|break|dinner|tea|park)\b/.test(lower)) {
          updatedTracking = prev.liveTracking.map((t) =>
            t.busNumber === busNumber
              ? { ...t, speedKmh: 0, status: "Halted", lastPing: "Just now" }
              : t
          );
          replyText =
            "Copy Chalisgaon Desk! Halting coach safely now (Speed: 0 km/h, Status: Halted).";
        } else if (/\b(start|move|resume|drive|go|depart)\b/.test(lower)) {
          const resumeSpeed = currentSpeed > 0 ? currentSpeed : 72;
          updatedTracking = prev.liveTracking.map((t) =>
            t.busNumber === busNumber
              ? { ...t, speedKmh: resumeSpeed, status: "Moving", lastPing: "Just now" }
              : t
          );
          replyText = `Copy Chalisgaon Desk! Resuming journey now (Speed: ${resumeSpeed} km/h, Status: Moving).`;
        } else if (/\b(slow|reduce|careful|caution)\b/.test(lower)) {
          const slowerSpeed = Math.max(40, (currentSpeed || 72) - 18);
          updatedTracking = prev.liveTracking.map((t) =>
            t.busNumber === busNumber
              ? { ...t, speedKmh: slowerSpeed, status: "Moving", lastPing: "Just now" }
              : t
          );
          replyText = `Copy Chalisgaon Desk! Reducing speed to ${slowerSpeed} km/h for safety.`;
        } else if (/\b(fast|hurry|accelerate|increase|boost)\b/.test(lower)) {
          const fasterSpeed = Math.min(95, (currentSpeed || 72) + 15);
          updatedTracking = prev.liveTracking.map((t) =>
            t.busNumber === busNumber
              ? { ...t, speedKmh: fasterSpeed, status: "Moving", lastPing: "Just now" }
              : t
          );
          replyText = `Copy Chalisgaon Desk! Increasing highway pace to ${fasterSpeed} km/h.`;
        } else if (/\b(fuel|diesel|petrol|refill)\b/.test(lower)) {
          replyText =
            "Copy Chalisgaon Desk! Stopping at the next highway fuel pump to refill diesel and log the receipt.";
        }
      }

      const autoReply =
        senderMode === "care"
          ? [
              {
                id: `${Date.now()}-reply`,
                from: "driver" as const,
                senderName: driverName,
                text: replyText,
                time: now,
              },
            ]
          : [];

      return {
        ...prev,
        liveTracking: updatedTracking,
        customerCareChats: {
          ...prev.customerCareChats,
          [busNumber]: [
            ...(prev.customerCareChats[busNumber] || []),
            newMsg,
            ...autoReply,
          ],
        },
      };
    }, "Instruction sent & followed by driver");
  };

  const updateStaffProfile = (
    staffId: string,
    updates: Pick<StaffProfile, "phone" | "email" | "city" | "address" | "bloodGroup" | "emergencyContact">
  ) => {
    commitState(
      (prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.staffId === staffId ? { ...s, ...updates } : s)),
      }),
      "Staff profile updated & saved"
    );
  };

  const addPassengerBooking = (
    booking: Omit<PassengerBooking, "pnr" | "bookedAt" | "status">
  ) => {
    const pnr = `AT${Math.floor(901250 + Math.random() * 8000)}`;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    commitState(
      (prev) => ({
        ...prev,
        passengerBookings: [
          { ...booking, pnr, bookedAt: now, status: "Confirmed" },
          ...prev.passengerBookings,
        ],
        bookings: prev.bookings.map((b) =>
          b.busNumber === booking.busNumber
            ? {
                ...b,
                bookedSeats: Math.min(b.totalSeats, b.bookedSeats + booking.seatNumbers.length),
                revenue: b.revenue + booking.amount,
              }
            : b
        ),
      }),
      `Booking ${pnr} confirmed & saved`
    );
  };

  const togglePassengerBookingStatus = (pnr: string) => {
    commitState((prev) => {
      const target = prev.passengerBookings.find((p) => p.pnr === pnr);
      if (!target) return prev;
      const nextStatus = target.status === "Confirmed" ? "Cancelled" : "Confirmed";
      const seatDelta =
        nextStatus === "Cancelled"
          ? -target.seatNumbers.length
          : target.seatNumbers.length;
      const amtDelta = nextStatus === "Cancelled" ? -target.amount : target.amount;
      return {
        ...prev,
        passengerBookings: prev.passengerBookings.map((p) =>
          p.pnr === pnr ? { ...p, status: nextStatus } : p
        ),
        bookings: prev.bookings.map((b) =>
          b.busNumber === target.busNumber
            ? {
                ...b,
                bookedSeats: Math.max(0, Math.min(b.totalSeats, b.bookedSeats + seatDelta)),
                revenue: Math.max(0, b.revenue + amtDelta),
              }
            : b
        ),
      };
    }, "Booking status updated & saved");
  };

  const deletePassengerBooking = (pnr: string) => {
    commitState((prev) => {
      const target = prev.passengerBookings.find((p) => p.pnr === pnr);
      if (!target) return prev;
      const wasConfirmed = target.status === "Confirmed";
      return {
        ...prev,
        passengerBookings: prev.passengerBookings.filter((p) => p.pnr !== pnr),
        bookings: prev.bookings.map((b) =>
          b.busNumber === target.busNumber && wasConfirmed
            ? {
                ...b,
                bookedSeats: Math.max(0, b.bookedSeats - target.seatNumbers.length),
                revenue: Math.max(0, b.revenue - target.amount),
              }
            : b
        ),
      };
    }, "Booking deleted & saved");
  };

  const processRefund = (refundId: string) => {
    setState((prev) => ({
      ...prev,
      refundTickets: prev.refundTickets.map((r) =>
        r.refundId === refundId
          ? {
              ...r,
              status: "Processed",
              processedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
            }
          : r
      ),
    }));
  };

  const advanceBusTracking = (busNumber: string) => {
    setState((prev) => ({
      ...prev,
      liveTracking: prev.liveTracking.map((t) => {
        if (t.busNumber !== busNumber) return t;
        const nextProgress = t.progressPercent >= 100 ? 10 : Math.min(100, t.progressPercent + 12);
        const idx = Math.min(
          t.checkpoints.length - 1,
          Math.floor((nextProgress / 100) * (t.checkpoints.length - 1))
        );
        return {
          ...t,
          progressPercent: nextProgress,
          currentCity: t.checkpoints[idx],
          speedKmh: nextProgress >= 100 ? 0 : 70 + (nextProgress % 15),
          status: nextProgress >= 100 ? "Arrived" : "Moving",
          lat: Number((t.lat + 0.08).toFixed(4)),
          lng: Number((t.lng + 0.06).toFixed(4)),
        };
      }),
    }));
  };

  const tickLivePositions = () => {
    const endpoints: Record<string, { o: [number, number]; d: [number, number] }> = {
      "MH-01-AT-1024": { o: [20.4606, 75.016], d: [28.6139, 77.209] },
      "DL-01-AT-2045": { o: [20.4606, 75.016], d: [22.5726, 88.3639] },
      "TS-09-AT-6033": { o: [20.4606, 75.016], d: [12.9716, 77.5946] },
      "KA-01-AT-3099": { o: [20.4606, 75.016], d: [19.076, 72.8777] },
    };
    setState((prev) => ({
      ...prev,
      liveTracking: prev.liveTracking.map((t) => {
        if (t.status !== "Moving") return t;
        const ep = endpoints[t.busNumber];
        const nextProgress = t.progressPercent >= 98 ? 12 : Number((t.progressPercent + 0.6).toFixed(1));
        const ratio = nextProgress / 100;
        const idx = Math.min(
          t.checkpoints.length - 1,
          Math.floor(ratio * (t.checkpoints.length - 1))
        );
        const lat = ep
          ? Number((ep.o[0] + (ep.d[0] - ep.o[0]) * ratio).toFixed(4))
          : t.lat;
        const lng = ep
          ? Number((ep.o[1] + (ep.d[1] - ep.o[1]) * ratio).toFixed(4))
          : t.lng;
        return {
          ...t,
          progressPercent: nextProgress,
          currentCity: t.checkpoints[idx],
          lat,
          lng,
        };
      }),
    }));
  };

  const addAnnouncement = (
    ann: Omit<TravelAnnouncement, "id" | "createdAt" | "createdBy">
  ) => {
    setState((prev) => ({
      ...prev,
      announcements: [
        {
          ...ann,
          id: `ANN-${String(prev.announcements.length + 1).padStart(2, "0")}`,
          createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
          createdBy: prev.currentUser?.name || "Manager",
        },
        ...prev.announcements,
      ],
    }));
  };

  const toggleAnnouncement = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === id ? { ...a, active: !a.active } : a
      ),
    }));
  };

  const deleteAnnouncement = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
  };

  const markSalaryPaid = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.staffId === staffId
          ? {
              ...s,
              paymentStatus: "Paid",
              lastPaidDate: new Date().toISOString().slice(0, 10),
            }
          : s
      ),
    }));
  };

  const updateStaffAccount = (
    staffId: string,
    updates: Pick<StaffProfile, "bankName" | "accountNumber" | "ifscCode" | "upiId" | "accountStatus">
  ) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.staffId === staffId ? { ...s, ...updates } : s)),
    }));
  };

  const verifyStaffDocument = (staffId: string, docName: string, docNumber?: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => {
        if (s.staffId !== staffId) return s;
        return {
          ...s,
          documents: s.documents.map((d) =>
            d.name === docName
              ? {
                  ...d,
                  docNumber: docNumber || d.docNumber,
                  status: "Verified",
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : d
          ),
        };
      }),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        hydrated,
        lastSavedMessage,
        sendDriverDispatch,
        sendCustomerCareMessage,
        updateStaffProfile,
        login,
        register,
        logout,
        approveUser,
        rejectUser,
        purchaseBus,
        sellBus,
        addMaintenance,
        toggleMaintenanceStatus,
        addRepair,
        resolveRepair,
        reportAccident,
        addPetrolLog,
        addRoute,
        updateRoute,
        deleteRoute,
        addPassengerBooking,
        togglePassengerBookingStatus,
        deletePassengerBooking,
        processRefund,
        advanceBusTracking,
        tickLivePositions,
        addAnnouncement,
        toggleAnnouncement,
        deleteAnnouncement,
        markSalaryPaid,
        updateStaffAccount,
        verifyStaffDocument,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppStore must be used inside AppleTravellersProvider");
  }
  return ctx;
}
