const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  const saved = localStorage.getItem("hajj_user");
  if (saved) {
    try {
      const user = JSON.parse(saved);
      return user.token || null;
    } catch { return null; }
  }
  return null;
}

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const token = getToken();
  const headers: Record<string, string> = {
    ...((options?.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (!(options?.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });
  return res.json();
}

async function fetchAPIFormData(endpoint: string, formData: FormData, method: string = "POST") {
  const token = getToken();
  const headers: Record<string, string> = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: formData,
  });
  return res.json();
}

export const api = {
  login: (data: any) => fetchAPI("/api/auth/login", { method: "POST", body: JSON.stringify(data) }),
  register: (data: any) => fetchAPI("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
  getMe: () => fetchAPI("/api/auth/me"),

  getDashboardStats: () => fetchAPI("/api/dashboard/stats"),
  getSyaoStats: (city: string) => fetchAPI(`/api/dashboard/syao-stats?city=${encodeURIComponent(city)}`),

  getEvents: () => fetchAPI("/api/events"),
  getEventsByCity: (city: string) => fetchAPI(`/api/events/city/${city}`),
  getEventById: (id: number) => fetchAPI(`/api/events/${id}`),
  createEvent: (data: any) => fetchAPI("/api/events", { method: "POST", body: JSON.stringify(data) }),
  updateEvent: (id: number, data: any) => fetchAPI(`/api/events/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  cancelEvent: (id: number) => fetchAPI(`/api/events/${id}/cancel`, { method: "PUT" }),
  uploadEventImage: (eventId: number, file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return fetchAPIFormData(`/api/events/${eventId}/image`, fd);
  },

  getCustomers: () => fetchAPI("/api/customers"),
  searchCustomers: (query: string) => fetchAPI(`/api/customers/search?query=${encodeURIComponent(query)}`),
  getCustomerById: (id: number) => fetchAPI(`/api/customers/${id}`),
  getCustomerKtp: (id: number) => fetchAPI(`/api/customers/${id}/ktp`),
  createCustomerWithKtp: (formData: FormData) => fetchAPIFormData("/api/customers/with-ktp", formData),

  getBookings: () => fetchAPI("/api/bookings"),
  getBookingById: (id: number) => fetchAPI(`/api/bookings/${id}`),
  getBookingsByCustomer: (customerId: number) => fetchAPI(`/api/bookings/customer/${customerId}`),
  createBooking: (data: any) => fetchAPI("/api/bookings", { method: "POST", body: JSON.stringify(data) }),
  createBookingWithCustomer: (formData: FormData) => fetchAPIFormData("/api/bookings/with-customer", formData),
  updateBooking: (id: number, data: any) => fetchAPI(`/api/bookings/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateBookingStatus: (id: number, data: any) => fetchAPI(`/api/bookings/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
  sendBookingWA: (id: number) => fetchAPI(`/api/bookings/${id}/send-wa`, { method: "POST" }),
  respondToBooking: (id: number, data: any, customerId: number) =>
    fetchAPI(`/api/bookings/${id}/respond?customerId=${customerId}`, { method: "PUT", body: JSON.stringify(data) }),

  getInvitationsByEvent: (eventId: number) => fetchAPI(`/api/invitations?eventId=${eventId}`),
  getInvitationsByCustomer: (customerId: number) => fetchAPI(`/api/invitations?customerId=${customerId}`),
  respondToInvitation: (id: number, action: string) =>
    fetchAPI(`/api/invitations/${id}/respond`, { method: "PUT", body: JSON.stringify({ action }) }),

  generateQR: (eventId: number, customerId: number) =>
    fetchAPI(`/api/qr/generate?eventId=${eventId}&customerId=${customerId}`, { method: "POST" }),
  scanQR: (data: any) => fetchAPI("/api/qr/scan", { method: "POST", body: JSON.stringify(data) }),

  getAttendanceByEvent: (eventId: number) => fetchAPI(`/api/attendance/event/${eventId}`),
  getCustomerAttendance: (customerId: number) => fetchAPI(`/api/attendance/customer/${customerId}`),
  isCustomerPresent: (customerId: number, eventId: number) =>
    fetchAPI(`/api/attendance/customer/${customerId}/event/${eventId}/present`),
  manualScanQR: (data: any) => fetchAPI("/api/attendance/manual", { method: "POST", body: JSON.stringify(data) }),

  getNotifications: (customerId: number) => fetchAPI(`/api/notifications/${customerId}`),
  getUnreadNotifications: (customerId: number) => fetchAPI(`/api/notifications/${customerId}/unread`),
  getUnreadCount: (customerId: number) => fetchAPI(`/api/notifications/${customerId}/count`),
  markAsRead: (id: number) => fetchAPI(`/api/notifications/${id}/read`, { method: "PUT" }),

  blastNotification: (eventId: number, data: any) =>
    fetchAPI(`/api/events/${eventId}/blast`, { method: "POST", body: JSON.stringify(data) }),
  previewBlast: (eventId: number, data: any) =>
    fetchAPI(`/api/events/${eventId}/blast-preview`, { method: "POST", body: JSON.stringify(data) }),
  acceptNotification: (id: number) =>
    fetchAPI(`/api/notifications/${id}/accept`, { method: "POST" }),

  sendEmailBlast: (eventId: number, entries: any[], city?: string) =>
    fetchAPI(`/api/blast/${eventId}/send`, { method: "POST", body: JSON.stringify({ entries, city }) }),
  getBlastStats: (eventId: number) => fetchAPI(`/api/blast/${eventId}/stats`),
  getBlastLogs: (eventId: number) => fetchAPI(`/api/blast/${eventId}/logs`),

  getAnalyticsPerformance: () => fetchAPI("/api/analytics/performance"),
  getAnalyticsLeaderboard: () => fetchAPI("/api/analytics/leaderboard"),
  getAnalyticsTrends: () => fetchAPI("/api/analytics/trends"),
  getEventPerformance: (eventId: number) => fetchAPI(`/api/analytics/event/${eventId}`),
  getSyaoDashboard: (city: string) => fetchAPI(`/api/analytics/syao-dashboard?city=${encodeURIComponent(city)}`),

  giveFeedback: (syaoId: number, data: any) =>
    fetchAPI(`/api/syao/${syaoId}/feedback`, { method: "POST", body: JSON.stringify(data) }),
  giveAward: (syaoId: number, data: any) =>
    fetchAPI(`/api/syao/${syaoId}/award`, { method: "POST", body: JSON.stringify(data) }),
  getSyaoFeedback: (syaoId: number) => fetchAPI(`/api/syao/${syaoId}/feedback`),
  getSyaoAwards: (syaoId: number) => fetchAPI(`/api/syao/${syaoId}/awards`),
  getAllVisibleAwards: () => fetchAPI("/api/syao/awards"),
  getSyaoPerformance: (syaoId: number) => fetchAPI(`/api/syao/${syaoId}/performance`),
  getAllSyao: () => fetchAPI("/api/customers"),

  getUsers: () => fetchAPI("/api/users"),
  createUser: (data: any) => fetchAPI("/api/users", { method: "POST", body: JSON.stringify(data) }),
  updateUser: (id: number, data: any) => fetchAPI(`/api/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteUser: (id: number) => fetchAPI(`/api/users/${id}`, { method: "DELETE" }),
};
