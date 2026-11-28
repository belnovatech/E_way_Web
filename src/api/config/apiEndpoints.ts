/**
 * Exhaustive registry of all 124 OpenAPI 3.1.0 endpoints from E-Way Electrical API.
 */
export const API_ENDPOINTS = {
  HEALTH: {
    CHECK: '/health',
  },
  AUTH: {
    SEND_OTP: '/v1/auth/send-otp',
    VERIFY_OTP: '/v1/auth/verify-otp',
    LOGIN: '/v1/auth/login',
    LOGOUT: '/v1/auth/logout',
    ME: '/v1/auth/me',
    CHANGE_PASSWORD: '/v1/auth/change-password',
  },
  STATIONS: {
    LIST: '/v1/stations',
    DETAIL: (stationId: string | number) => `/v1/stations/${stationId}`,
    CHARGERS: (stationId: string | number) => `/v1/stations/${stationId}/chargers`,
    VALIDATE_CHARGER: (chargerRef: string) =>
      `/v1/chargers/${encodeURIComponent(chargerRef)}/validate`,
    NEARBY_ZONES: '/v1/zones/nearby',
    OPERATIONS_SUMMARY: '/v1/operations/summary',
    OPERATIONS_CHARGERS: '/v1/operations/chargers',
  },
  CUSTOMER: {
    PROFILE: '/v1/customer/profile',
    SETTINGS: '/v1/customer/settings',
    DASHBOARD: '/v1/customer/dashboard',
    VEHICLES: '/v1/customer/vehicles',
    VEHICLE_DETAIL: (vehicleId: string | number) => `/v1/customer/vehicles/${vehicleId}`,
    VEHICLE_DEFAULT: (vehicleId: string | number) =>
      `/v1/customer/vehicles/${vehicleId}/default`,
    RESERVATIONS: '/v1/customer/reservations',
    RESERVATION_DETAIL: (reservationId: string | number) =>
      `/v1/customer/reservations/${reservationId}`,
    RESERVATION_CANCEL: (reservationId: string | number) =>
      `/v1/customer/reservations/${reservationId}/cancel`,
    CHARGING_HISTORY: '/v1/customer/charging-history',
    SUPPORT_TICKETS: '/v1/customer/support-tickets',
    SUPPORT_TICKET_REPLIES: (ticketId: string | number) =>
      `/v1/customer/support-tickets/${ticketId}/replies`,
    SUPPORT_TICKET_DETAIL: (ticketId: string | number) =>
      `/v1/customer/support-tickets/${ticketId}`,
    LEGACY_VEHICLES: '/v1/vehicles',
    LEGACY_DASHBOARD_SUMMARY: '/v1/dashboard/summary',
  },
  CHARGING: {
    SESSIONS: '/v1/charging/sessions',
    ACTIVE_SESSION: '/v1/charging/sessions/active',
    SESSION_DETAIL: (sessionId: string | number) => `/v1/charging/sessions/${sessionId}`,
    STOP_SESSION: (sessionId: string | number) => `/v1/charging/sessions/${sessionId}/stop`,
  },
  WALLET: {
    BALANCE: '/v1/wallet/balance',
    TRANSACTIONS: '/v1/wallet/transactions',
    STATEMENT_CSV: '/v1/wallet/statement.csv',
    TOPUP_INTENTS: '/v1/wallet/topup/intents',
    TOPUP_CONFIRM: '/v1/wallet/topup/confirm',
    PAYMENT_METHODS: '/v1/wallet/payment-methods',
    ADD_CARD: '/v1/wallet/payment-methods/cards',
    ADD_UPI: '/v1/wallet/payment-methods/upi',
    ADD_NETBANKING: '/v1/wallet/payment-methods/netbanking',
    SET_DEFAULT_METHOD: (methodId: string | number) =>
      `/v1/wallet/payment-methods/${methodId}/default`,
    DELETE_METHOD: (methodId: string | number) =>
      `/v1/wallet/payment-methods/${methodId}`,
  },
  NOTIFICATIONS: {
    LIST: '/v1/notifications',
    MARK_READ: (notificationId: string | number) =>
      `/v1/notifications/${notificationId}/read`,
    READ_ALL: '/v1/notifications/read-all',
  },
  ADMIN: {
    DASHBOARD: '/v1/admin/dashboard',
    ZONES: '/v1/admin/zones',
    ZONE_DETAIL: (zoneId: string | number) => `/v1/admin/zones/${zoneId}`,
    STATIONS: '/v1/admin/stations',
    CREATE_ZONE_STATION: (zoneId: string | number) =>
      `/v1/admin/zones/${zoneId}/stations`,
    CHARGING_POINTS: '/v1/admin/charging-points',
    CHARGING_POINT_DETAIL: (pointId: string | number) =>
      `/v1/admin/charging-points/${pointId}`,
    USERS: '/v1/admin/users',
    USER_STATUS: (userId: string | number) => `/v1/admin/users/${userId}/status`,
    VEHICLES: '/v1/admin/vehicles',
    VEHICLE_VERIFY: (vehicleId: string | number) =>
      `/v1/admin/vehicles/${vehicleId}/verify`,
    CHARGING_SESSIONS: '/v1/admin/charging-sessions',
    CHARGING_SESSION_STOP: (sessionId: string | number) =>
      `/v1/admin/charging-sessions/${sessionId}/stop`,
    CHARGING_SESSION_REFUND: (sessionId: string | number) =>
      `/v1/admin/charging-sessions/${sessionId}/refund`,
    RESERVATIONS: '/v1/admin/reservations',
    RESERVATION_CANCEL: (reservationId: string | number) =>
      `/v1/admin/reservations/${reservationId}/cancel`,
    TARIFFS: '/v1/admin/tariffs',
    TARIFF_DETAIL: (tariffId: string | number) => `/v1/admin/tariffs/${tariffId}`,
    WALLET_TRANSACTIONS: '/v1/admin/wallet-transactions',
    WALLET_ADJUSTMENTS: '/v1/admin/wallet-adjustments',
    FIELD_ENGINEERS: '/v1/admin/field-engineers',
    FIELD_ENGINEER_DETAIL: (engineerId: string | number) =>
      `/v1/admin/field-engineers/${engineerId}`,
    MAINTENANCE_TICKETS: '/v1/admin/maintenance-tickets',
    MAINTENANCE_TICKET_DETAIL: (ticketId: string | number) =>
      `/v1/admin/maintenance-tickets/${ticketId}`,
    MAINTENANCE_TICKET_ASSIGN: (ticketId: string | number) =>
      `/v1/admin/maintenance-tickets/${ticketId}/assign`,
    MAINTENANCE_TICKET_NOTES: (ticketId: string | number) =>
      `/v1/admin/maintenance-tickets/${ticketId}/notes`,
    MAINTENANCE_TICKET_RESOLVE: (ticketId: string | number) =>
      `/v1/admin/maintenance-tickets/${ticketId}/resolve`,
    AUDIT_LOGS: '/v1/admin/audit-logs',
    REPORTS: '/v1/admin/reports',
    REPORTS_SESSIONS_CSV: '/v1/admin/reports/sessions.csv',
    SETTINGS: '/v1/admin/settings',
    SUPPORT_TICKETS: '/v1/admin/support-tickets',
    SUPPORT_TICKET_REPLIES: (ticketId: string | number) =>
      `/v1/admin/support-tickets/${ticketId}/replies`,
    SUPPORT_TICKET_DETAIL: (ticketId: string | number) =>
      `/v1/admin/support-tickets/${ticketId}`,
  },
  ROLES: {
    PERMISSIONS: '/v1/admin/permissions',
    ROLES: '/v1/admin/roles',
    ROLE_DETAIL: (roleId: string | number) => `/v1/admin/roles/${roleId}`,
    STAFF: '/v1/admin/staff',
    STAFF_ROLE: (staffId: string | number) => `/v1/admin/staff/${staffId}/role`,
    STAFF_STATUS: (staffId: string | number) => `/v1/admin/staff/${staffId}/status`,
  },
  SUPER_ADMIN: {
    AREAS: '/v1/super-admin/areas',
    ADMINS: '/v1/super-admin/admins',
    ADMIN_DETAIL: (adminId: string | number) => `/v1/super-admin/admins/${adminId}`,
    ADMIN_STATUS: (adminId: string | number) => `/v1/super-admin/admins/${adminId}/status`,
    ADMIN_AREAS: (adminId: string | number) => `/v1/super-admin/admins/${adminId}/areas`,
    CUSTOMERS: '/v1/super-admin/customers',
    TRANSACTIONS: '/v1/super-admin/transactions',
    SETTLEMENTS: '/v1/super-admin/settlements',
    SETTLEMENT_VERIFY: (settlementId: string | number) =>
      `/v1/super-admin/settlements/${settlementId}/verify`,
    SETTLEMENT_DISPUTE: (settlementId: string | number) =>
      `/v1/super-admin/settlements/${settlementId}/dispute`,
    DASHBOARD: '/v1/super-admin/dashboard',
    AUDIT_LOGS: '/v1/super-admin/audit-logs',
    REPORT: (reportType: string) =>
      `/v1/super-admin/reports/${encodeURIComponent(reportType)}`,
  },
  OCPP: {
    HEARTBEAT: '/v1/ocpp/heartbeat',
    METER_VALUES: '/v1/ocpp/meter-values',
    STATUS_NOTIFICATION: '/v1/ocpp/status-notification',
  },
} as const;
