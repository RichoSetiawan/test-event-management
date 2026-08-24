const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  return res.json();
}

export const api = {
  login: (data: any) => fetchAPI("/api/auth/login", { method: "POST", body: JSON.stringify(data) }),
  register: (data: any) => fetchAPI("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),

  getDashboardStats: () => fetchAPI("/api/dashboard/stats"),

  getEvents: () => fetchAPI("/api/events"),
  getEventsByCity: (city: string) => fetchAPI(`/api/events/city/${city}`),
  createEvent: (data: any, role: string) => fetchAPI(`/api/events?role=${role}`, { method: "POST", body: JSON.stringify(data) }),
  blastNotification: (eventId: number, data: any, role: string) =>
    fetchAPI(`/api/events/${eventId}/blast?role=${role}`, { method: "POST", body: JSON.stringify(data) }),

  updateEvent: (id: number, data: any, role: string) => fetchAPI(`/api/events/${id}?role=${role}`, { method: "PUT", body: JSON.stringify(data) }),
  cancelEvent: (id: number, role: string) => fetchAPI(`/api/events/${id}/cancel?role=${role}`, { method: "PUT" }),

  getCustomers: () => fetchAPI("/api/customers"),

  getBookings: () => fetchAPI("/api/bookings"),
  getBookingsByCustomer: (customerId: number) => fetchAPI(`/api/bookings/customer/${customerId}`),
  createBooking: (data: any, role: string) =>
    fetchAPI(`/api/bookings?role=${role}`, { method: "POST", body: JSON.stringify(data) }),
  updateBookingStatus: (id: number, data: any) =>
    fetchAPI(`/api/bookings/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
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
  manualScanQR: (data: any) => fetchAPI("/api/attendance/manual", { method: "POST", body: JSON.stringify(data) }),

  getNotifications: (customerId: number) => fetchAPI(`/api/notifications/${customerId}`),
  markAsRead: (id: number) => fetchAPI(`/api/notifications/${id}/read`, { method: "PUT" }),
};
