export type UserRole = "Manager" | "Driver" | "Accountant" | "Cleaner";

export type ApprovalStatus = "approved" | "pending" | "rejected";

export interface UserAccount {
  id: string;
  password: string;
  name: string;
  role: UserRole;
  status: ApprovalStatus;
  phone: string;
  email: string;
  city: string;
  createdAt: string;
}

export type BusStatus = "Active" | "In Maintenance" | "In Repair" | "Sold";

export interface BusVehicle {
  busNumber: string;
  model: string;
  type: "AC Sleeper" | "AC Seater" | "Volvo Multi-Axle" | "Non-AC Sleeper";
  capacity: number;
  depotCity: string;
  assignedDriver: string;
  status: BusStatus;
  purchaseDate: string;
  purchasePrice: number;
  odometerKm: number;
  soldDate?: string;
  soldPrice?: number;
  buyerName?: string;
}

export interface MaintenanceRecord {
  id: string;
  busNumber: string;
  task: string;
  type: "Routine Service" | "Deep Cleaning" | "Tyre & Brake Check" | "AC Servicing";
  date: string;
  nextDue: string;
  cost: number;
  performedBy: string;
  status: "Completed" | "Scheduled";
}

export interface RepairRecord {
  id: string;
  busNumber: string;
  issue: string;
  workshop: string;
  severity: "Low" | "Medium" | "Critical";
  cost: number;
  reportedDate: string;
  status: "In Progress" | "Resolved" | "Pending";
}

export interface AccidentRecord {
  id: string;
  busNumber: string;
  driverName: string;
  date: string;
  location: string;
  severity: "Minor" | "Moderate" | "Major";
  description: string;
  insuranceClaim: "Filed" | "Approved" | "Under Review" | "Not Needed";
  estimatedDamage: number;
}

export interface PetrolLog {
  id: string;
  busNumber: string;
  date: string;
  fuelType: "Diesel" | "Petrol";
  liters: number;
  ratePerLiter: number;
  totalCost: number;
  odometerKm: number;
  station: string;
  city: string;
  loggedBy: string;
}

export interface DailyRoute {
  id: string;
  routeCode: string;
  origin: string;
  destination: string;
  viaCities: string;
  distanceKm: number;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  busNumber: string;
  driverName: string;
  status: "On Time" | "Departed" | "Boarding" | "Delayed";
}

export interface BusBooking {
  busNumber: string;
  route: string;
  totalSeats: number;
  bookedSeats: number;
  revenue: number;
  date: string;
}

export interface PassengerBooking {
  pnr: string;
  bookedBy: string;
  bookingLocation: string;
  passengerName: string;
  passengerAge: number;
  passengerGender: "M" | "F" | "Other";
  passengerPhone: string;
  busNumber: string;
  route: string;
  seatNumbers: string[];
  amount: number;
  status: "Confirmed" | "Cancelled" | "Waiting";
  bookedAt: string;
}

export interface CancelledTicket {
  pnr: string;
  passengerName: string;
  phone: string;
  busNumber: string;
  route: string;
  travelDate: string;
  reason: string;
  cancelledAt: string;
  ticketAmount: number;
}

export interface RefundTicket {
  refundId: string;
  pnr: string;
  passengerName: string;
  busNumber: string;
  refundAmount: number;
  paymentMode: "UPI" | "Bank Transfer" | "Card Reversal";
  status: "Pending" | "Processed";
  requestedAt: string;
  processedAt?: string;
}

export interface LiveBusTracking {
  busNumber: string;
  route: string;
  origin: string;
  destination: string;
  currentCity: string;
  highway: string;
  progressPercent: number;
  speedKmh: number;
  eta: string;
  driverName: string;
  driverPhone: string;
  status: "Moving" | "Halted" | "Arrived";
  checkpoints: string[];
  lat: number;
  lng: number;
}

export interface TravelAnnouncement {
  id: string;
  title: string;
  message: string;
  category: "Delay" | "Festive Special" | "Route Diversion" | "Weather Alert" | "General";
  priority: "High" | "Normal";
  active: boolean;
  createdAt: string;
  createdBy: string;
}

export interface StaffDocument {
  name: string;
  docNumber: string;
  status: "Verified" | "Pending" | "Missing";
  updatedAt: string;
}

export interface StaffProfile {
  staffId: string;
  userId: string;
  name: string;
  role: UserRole;
  phone: string;
  email: string;
  city: string;
  address: string;
  bloodGroup: string;
  emergencyContact: string;
  joiningDate: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  paymentStatus: "Paid" | "Pending";
  lastPaidDate: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  panNumber: string;
  accountStatus: "Verified" | "Pending";
  documents: StaffDocument[];
}
