export const ENDPOINTS = {
  AUTH: { LOGIN: '/api/auth/login', LOGOUT: '/api/auth/logout', ME: '/api/auth/me' },
  ORDERS: {
    LIST: '/api/orders',
    CREATE: '/api/orders',
    DETAIL: (id: string) => `/api/orders/${encodeURIComponent(id)}`,
    RETRY: (id: string) => `/api/admin/orders/${encodeURIComponent(id)}/retry`,
    ADMIN_LIST: '/api/admin/orders',
  },
} as const;
