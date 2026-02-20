const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

async function request<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...init } = options;
  const headers: HeadersInit = {
    ...(init.headers as HeadersInit),
  };
  if (init.body instanceof FormData) {
    // Let browser set Content-Type for FormData
  } else if (typeof init.body === 'string' || (typeof init.body === 'object' && init.body !== null && !(init.body instanceof ArrayBuffer))) {
    (headers as Record<string, string>)['Content-Type'] = 'application/json';
  }
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(Array.isArray(err.detail) ? err.detail.map((d: { msg: string }) => d.msg).join(', ') : err.detail || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// Public
export const publicApi = {
  getMedia: (folder?: string) => request<Media[]>(`/media${folder ? `?folder=${encodeURIComponent(folder)}` : ''}`),
  getServices: () => request<Service[]>(`/services`),
  getDesigns: () => request<Media[]>(`/designs`),
  tryOn: (form: FormData) => request<TryOnResponse>(`/try-on`, { method: 'POST', body: form }),
  getBookingSlots: (fromDate: string, toDate: string) =>
    request<Slot[]>(`/bookings/slots?from_date=${encodeURIComponent(fromDate)}&to_date=${encodeURIComponent(toDate)}`),
  createBooking: (data: BookingCreate) =>
    request<Booking>(`/bookings`, { method: 'POST', body: JSON.stringify(data) }),
  uploadOrderInspiration: (files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append("files", f));
    return request<{ urls: string[] }>("/orders/inspiration", { method: "POST", body: form });
  },
  createOrder: (data: OrderCreate) =>
    request<OrderType>("/orders", { method: "POST", body: JSON.stringify(data) }),
};

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    request<TokenOut>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
};

// Admin (with token)
export function adminApi(token: string) {
  return {
    getMedia: (folder?: string) =>
      request<Media[]>(`/admin/media${folder ? `?folder=${encodeURIComponent(folder)}` : ''}`, { token }),
    uploadMedia: (form: FormData) =>
      request<Media>('/admin/media', { method: 'POST', body: form, token }),
    updateMedia: (id: number, data: Partial<Media>) =>
      request<Media>(`/admin/media/${id}`, { method: 'PATCH', body: JSON.stringify(data), token }),
    deleteMedia: (id: number) =>
      request<void>(`/admin/media/${id}`, { method: 'DELETE', token }),
    getServices: () => request<Service[]>(`/admin/services`, { token }),
    createService: (data: ServiceCreate) =>
      request<Service>('/admin/services', { method: 'POST', body: JSON.stringify(data), token }),
    updateService: (id: number, data: Partial<Service>) =>
      request<Service>(`/admin/services/${id}`, { method: 'PATCH', body: JSON.stringify(data), token }),
    deleteService: (id: number) =>
      request<void>(`/admin/services/${id}`, { method: 'DELETE', token }),
    getBookings: (params?: { status?: string }) => {
      const sp = new URLSearchParams();
      if (params?.status) sp.set('status', params.status);
      return request<Booking[]>(`/admin/bookings${sp.toString() ? `?${sp}` : ''}`, { token });
    },
    updateBooking: (id: number, data: Partial<Booking>) =>
      request<Booking>(`/admin/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(data), token }),
    getOrders: (params?: { status?: string }) => {
      const sp = new URLSearchParams();
      if (params?.status) sp.set('status', params.status);
      return request<OrderType[]>(`/admin/orders${sp.toString() ? `?${sp}` : ''}`, { token });
    },
    getOrder: (id: number) => request<OrderType>(`/admin/orders/${id}`, { token }),
    updateOrder: (id: number, data: Partial<OrderType>) =>
      request<OrderType>(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(data), token }),
    createOrderPaymentLink: (orderId: number, body?: { amount?: number; success_url?: string; cancel_url?: string }) =>
      request<{ url: string }>(`/admin/orders/${orderId}/payment-link`, { method: 'POST', body: JSON.stringify(body ?? {}), token }),
    getReportsSummary: () => request<ReportsSummary>('/admin/reports/summary', { token }),
    getOrdersExportUrl: () => `${API_BASE}/admin/reports/orders/export?format=csv`,
    getBookingsExportUrl: () => `${API_BASE}/admin/reports/bookings/export?format=csv`,
  };
}

// Types
export interface Media {
  id: number;
  key: string;
  url: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string | null;
  caption: string | null;
  folder: string | null;
  sort_order: number;
  is_design_for_tryon: boolean;
}

export interface Service {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  price_ghs: number | string | null;
  price_usd: number | string | null;
  image_url: string | null;
  variants: Record<string, unknown> | null;
  is_active: boolean;
  sort_order: number;
}

export interface ServiceCreate {
  slug: string;
  name: string;
  description?: string | null;
  price_ghs?: number | string | null;
  price_usd?: number | string | null;
  variants?: Record<string, unknown> | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface TryOnResponse {
  result_url: string;
  result_id?: number;
}

export interface TokenOut {
  access_token: string;
  token_type: string;
  admin: { id: number; email: string; role: string; full_name: string | null };
}

export interface Slot {
  start: string;
  end: string;
}

export interface BookingCreate {
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  booking_type: string;
  slot_start: string;
  slot_end: string;
  notes?: string | null;
}

export interface Booking {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  booking_type: string;
  slot_start: string;
  slot_end: string;
  status: string;
  google_meet_link: string | null;
  notes: string | null;
  created_at: string;
}

export interface OrderCreate {
  service_id?: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  customer_country?: string | null;
  inspiration_urls?: string[] | null;
  inspiration_notes?: string | null;
  measurement_method?: string | null;
  measurement_json?: Record<string, unknown> | null;
  delivery_or_pickup?: string | null;
  currency?: string;
}

export interface OrderType {
  id: number;
  service_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_country: string | null;
  inspiration_urls: string[] | null;
  inspiration_notes: string | null;
  measurement_method: string | null;
  measurement_json: Record<string, unknown> | null;
  delivery_or_pickup: string | null;
  currency: string;
  amount: number | string | null;
  deposit_percent: number | null;
  status: string;
  payment_status: string | null;
  created_at: string;
}

export interface RevenueByCurrency {
  currency: string;
  total: number;
  count: number;
}

export interface ReportsSummary {
  orders_count: number;
  bookings_count: number;
  revenue: RevenueByCurrency[];
  orders_by_status: { status: string; count: number }[];
  bookings_by_status: { status: string; count: number }[];
}
