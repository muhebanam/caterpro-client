export type Role = "customer" | "manager" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  phone: string | null;
  address: string | null;
  businessName: string | null;
  businessDescription: string | null;
  businessLogo: string | null;
  managerStatus: "none" | "pending" | "approved" | "rejected";
  active: boolean;
  createdAt: string | null;
  packageCount?: number;
  bookingCount?: number;
  completedBookings?: number;
  revenue?: number;
  latestApplication?: ManagerApplication | null;
};

export type Category = {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  isActive: boolean;
  order: number;
  packageCount?: number;
};

export type MenuItem = {
  id?: string;
  name: string;
  description: string;
  category: string;
  image?: string;
};

export type CateringPackage = {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  image: string;
  gallery: string[];
  pricePerPerson: number;
  minGuests: number;
  maxGuests?: number;
  menuItems: MenuItem[];
  additionalInfo: string;
  managerId: string;
  managerName: string;
  managerBusinessName: string;
  managerLogo?: string;
  isPublished: boolean;
  isFeatured: boolean;
  ratingAverage: number;
  ratingCount: number;
  createdAt: string;
  relatedPackages?: CateringPackage[];
};

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentStatus = "unpaid" | "awaiting_payment" | "paid" | "refunded";

export type BookingPackageSnapshot = {
  name: string;
  image: string;
  pricePerPerson: number;
  categoryName: string;
  minGuests: number;
  menuItems: MenuItem[];
  managerBusinessName: string;
};

export type StatusChange = {
  status: BookingStatus;
  at: string;
  by: string;
  note: string;
};

export type Booking = {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  managerId: string;
  packageId: string;
  packageSnapshot: BookingPackageSnapshot;
  package?: BookingPackageSnapshot;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions: string;
  totalAmount: number;
  status: BookingStatus;
  statusLabel: string;
  paymentStatus: PaymentStatus;
  canPay: boolean;
  rejectionReason?: string;
  statusHistory: StatusChange[];
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
};

export type Transaction = {
  _id: string;
  transactionId: string;
  bookingId: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  managerId: string;
  amount: number;
  currency: string;
  provider: "sslcommerz" | "mock";
  method: string;
  status: "pending" | "paid" | "failed" | "refunded";
  gatewayUrl: string;
  paidAt?: string;
  createdAt: string;
};

export type Review = {
  _id: string;
  bookingId: string;
  packageId: string;
  managerId: string;
  customerId: string;
  customerName: string;
  customerImage: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type ManagerApplication = {
  _id: string;
  userId: string;
  applicantName: string;
  email: string;
  businessName: string;
  contactNumber: string;
  address: string;
  description: string;
  experienceYears: number;
  status: "pending" | "approved" | "rejected";
  reviewNote: string;
  createdAt: string;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
};

export type CustomerStats = {
  summary: {
    totalBookings: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    totalPaid: number;
    awaitingPayment: number;
  };
  recentBookings: Booking[];
  statusDistribution: Array<{ _id: string; count: number }>;
};

export type ManagerStats = {
  summary: {
    packageCount: number;
    totalRequests: number;
    confirmed: number;
    completed: number;
    pending: number;
    awaitingPayment: number;
    awaitingPaymentAmount: number;
    revenue: number;
    successfulTransactions: number;
  };
  monthlyRevenue: Array<{ key: string; label: string; revenue: number; transactions: number }>;
  statusDistribution: Array<{ _id: string; count: number }>;
  popularPackages: Array<{ _id: string; bookings: number; revenue: number }>;
  recentBookings: Booking[];
};

export type AdminStats = {
  summary: {
    customers: number;
    managers: number;
    admins: number;
    packages: number;
    totalBookings: number;
    completedEvents: number;
    pendingBookings: number;
    revenue: number;
    successfulTransactions: number;
    pendingApplications: number;
  };
  monthlyRevenue: Array<{ key: string; label: string; revenue: number; transactions: number }>;
  statusDistribution: Array<{ _id: string; count: number }>;
  popularPackages: Array<{ _id: string; bookings: number; revenue: number }>;
  categoryDistribution: Array<{ _id: string; name: string; slug: string; packages: number }>;
};
