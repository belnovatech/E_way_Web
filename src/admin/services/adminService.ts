import {
  AdminZone,
  AdminChargingPoint,
  AdminUser,
  AdminVehicle,
  AdminChargingSession,
  AdminTariffPlan,
  AdminMaintenanceTicket,
  AdminFieldEngineer,
  AdminRolePermission,
  RoleStaffMember,
  PermissionDefinition,
  AdminAuditLog,
  AdminDashboardOverview,
  AdminReportsData,
  AdminVehicleCategoryReport,
} from '../types/admin';

// Live API Services
import { adminDashboardService } from '../../api/services/admin/adminDashboardService';
import { adminZonesStationsService } from '../../api/services/admin/adminZonesStationsService';
import { adminChargersService } from '../../api/services/admin/adminChargersService';
import { adminUsersVehiclesService } from '../../api/services/admin/adminUsersVehiclesService';
import { adminSessionsReservationsService } from '../../api/services/admin/adminSessionsReservationsService';
import { adminPricingWalletService } from '../../api/services/admin/adminPricingWalletService';
import { adminMaintenanceService } from '../../api/services/admin/adminMaintenanceService';
import { adminSupportSettingsAuditService } from '../../api/services/admin/adminSupportSettingsAuditService';
import { rolesPermissionsApiService } from '../../api/services/roles/rolesPermissionsApiService';
import { ocppGatewayApiService } from '../../api/services/ocpp/ocppGatewayApiService';
import { stationsApiService } from '../../api/services/stations/stationsApiService';

const PERMISSIONS_CATALOG: PermissionDefinition[] = [
  { id: 'perm_01', code: 'VIEW_ZONES', name: 'View Charging Zones & Hubs', description: 'Inspect regional zone maps, substation load capacity, and geographical distribution.', category: 'Grid Operations' },
  { id: 'perm_02', code: 'EDIT_ZONES', name: 'Create & Modify Zone Parameters', description: 'Add new charging hubs, adjust peak power thresholds, and update zone contacts.', category: 'Grid Operations', isDangerous: true },
  { id: 'perm_03', code: 'REBOOT_CHARGER', name: 'Remote OCPP Charger Reboot', description: 'Send hard/soft remote reset commands to live station hardware over OCPP 1.6J/2.0.1.', category: 'Grid Operations', isDangerous: true },
  { id: 'perm_04', code: 'START_STOP_CHARGER', name: 'Remote Start / Force Stop Session', description: 'Remotely initiate or emergency-terminate ongoing high-voltage EV charging sessions.', category: 'Grid Operations', isDangerous: true },
  { id: 'perm_05', code: 'OVERRIDE_LOAD', name: 'Override Dynamic Load Balancing', description: 'Bypass automatic grid limiter policies during urgent commercial fleet operations.', category: 'Grid Operations', isDangerous: true },
  { id: 'perm_06', code: 'VIEW_MAINTENANCE', name: 'View Maintenance & Diagnostics', description: 'Access field operations console, open hardware alerts, and error code telemetry.', category: 'Maintenance' },
  { id: 'perm_07', code: 'UPDATE_TICKET', name: 'Update & Triage Work Orders', description: 'Change maintenance incident states, modify severity, and record technician field notes.', category: 'Maintenance' },
  { id: 'perm_08', code: 'HARDWARE_TEST', name: 'Execute Diagnostics & Self-Test', description: 'Run remote solenoid latch tests, contactor cycle tests, and ground fault simulations.', category: 'Maintenance', isDangerous: true },
  { id: 'perm_09', code: 'DISPATCH_MAINTENANCE', name: 'Dispatch Field Technicians', description: 'Assign certified zone engineers and schedule on-site emergency recovery visits.', category: 'Maintenance' },
  { id: 'perm_10', code: 'CLEAR_LOCKOUT', name: 'Clear Safety Lockouts', description: 'Override OCPP safety fault lockouts and return isolated hardware back to service.', category: 'Maintenance', isDangerous: true },
  { id: 'perm_11', code: 'VIEW_REVENUE', name: 'View Revenue & Wallet Ledgers', description: 'Inspect daily gross collections, wallet balances, transaction logs, and payout streams.', category: 'Finance' },
  { id: 'perm_12', code: 'TARIFF_EDIT', name: 'Modify Pricing & Tariff Rates', description: 'Create, update, and publish per-kWh tariffs, peak multipliers, and parking penalties.', category: 'Finance', isDangerous: true },
  { id: 'perm_13', code: 'PROCESS_REFUNDS', name: 'Authorize Session Refunds', description: 'Approve disputed charging transactions and issue direct wallet and gateway refunds.', category: 'Finance', isDangerous: true },
  { id: 'perm_14', code: 'WALLET_ADJUST', name: 'Adjust Driver Wallet Balances', description: 'Perform manual debit/credit ledger adjustments on customer and corporate fleet accounts.', category: 'Finance', isDangerous: true },
  { id: 'perm_15', code: 'EXPORT_FINANCIALS', name: 'Export Tax & GST Settlement Books', description: 'Download audited GST statements, settlement batches, and revenue reconciliation records.', category: 'Finance' },
  { id: 'perm_16', code: 'USER_MANAGEMENT', name: 'Manage Driver & Corporate Accounts', description: 'Create, update, suspend, or terminate driver profiles, RFID tags, and vehicle associations.', category: 'Users', isDangerous: true },
  { id: 'perm_17', code: 'VIEW_PII', name: 'Inspect Unmasked Driver Identity (PII)', description: 'View unmasked driver phone numbers, PAN card numbers, and banking payment methods.', category: 'Users', isDangerous: true },
  { id: 'perm_18', code: 'ROLE_MANAGEMENT', name: 'Manage Security Roles & Staff Clearance', description: 'Create custom RBAC roles, grant permissions, and reassign employee access levels.', category: 'Security', isDangerous: true },
  { id: 'perm_19', code: 'AUDIT_LOGS', name: 'Inspect Immutable Security Audit Logs', description: 'Access tamper-evident system journals, administrator action logs, and IP history.', category: 'Security' },
  { id: 'perm_20', code: 'VIEW_REPORTS', name: 'Generate Operational & Energy Reports', description: 'Export grid telemetry, carbon offset calculations, and DISCOM utilization analytics.', category: 'Reporting' },
];

class AdminService {
  /**
   * Dashboard Overview (Live API from /v1/admin/dashboard)
   */
  async getDashboardOverview(): Promise<AdminDashboardOverview> {
    try {
      const res = await adminDashboardService.getDashboard();
      const data: any = (res as any)?.data || res;
      if (data) {
        return {
          totalZones: Number(data.totalZones) || 0,
          totalChargingPoints: Number(data.totalChargingPoints) || 0,
          availablePoints: Number(data.availablePoints) || 0,
          chargingPoints: Number(data.chargingPoints) || 0,
          reservedPoints: Number(data.reservedPoints) || 0,
          maintenancePoints: Number(data.maintenancePoints) || 0,
          todayRevenueINR: Number(data.todayRevenueINR) || 0,
          todayRevenueGrowthPercent: Number(data.todayRevenueGrowthPercent) || 0,
          activeSessionsCount: Number(data.activeSessionsCount) || 0,
          activeSessionsLiveValueINR: Number(data.activeSessionsLiveValueINR) || 0,
          energyDeliveredTodayKWh: Number(data.energyDeliveredTodayKWh) || 0,
          monthlyRevenueINR: Number(data.monthlyRevenueINR) || 0,
          revenueTrend: Array.isArray(data.revenueTrend) ? data.revenueTrend : [],
          vehicleDistribution: Array.isArray(data.vehicleDistribution) ? data.vehicleDistribution : [],
          zonesSummary: Array.isArray(data.zonesSummary) ? data.zonesSummary : [],
        };
      }
    } catch (e) {
      console.warn('adminService: getDashboardOverview error', e);
    }

    return {
      totalZones: 0,
      totalChargingPoints: 0,
      availablePoints: 0,
      chargingPoints: 0,
      reservedPoints: 0,
      maintenancePoints: 0,
      todayRevenueINR: 0,
      todayRevenueGrowthPercent: 0,
      activeSessionsCount: 0,
      activeSessionsLiveValueINR: 0,
      energyDeliveredTodayKWh: 0,
      monthlyRevenueINR: 0,
      revenueTrend: [],
      vehicleDistribution: [],
      zonesSummary: [],
    };
  }

  /**
   * Zones Management
   */
  async getZones(): Promise<AdminZone[]> {
    try {
      const res = await adminZonesStationsService.getZones();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((z: any) => ({
          id: z.id || z.code,
          code: z.code || z.id,
          name: z.name || 'Zone Hub',
          address: z.address || `${z.city || 'AP'}, Andhra Pradesh`,
          city: z.city || 'Vijayawada',
          state: z.state || 'Andhra Pradesh',
          totalChargers: z.totalChargers ?? z.chargersCount ?? 10,
          availableChargers: z.availableChargers ?? 0,
          chargingCount: z.chargingCount ?? 0,
          reservedCount: z.reservedCount ?? 0,
          maintenanceCount: z.maintenanceCount ?? 0,
          powerCapacityKw: z.powerCapacityKw ?? 0,
          currentLoadKw: z.currentLoadKw ?? 0,
          todayRevenueINR: z.todayRevenueINR ?? 0,
          operatingHours: z.operatingHours || '24/7',
          contactNumber: z.contactNumber || 'N/A',
          status: z.status || 'Active',
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getZones', e);
    }
    return [];
  }

  async createZone(newZone: Partial<AdminZone>): Promise<AdminZone> {
    const res = await adminZonesStationsService.createZone({
      code: newZone.code || `AP-Z0${Date.now() % 100}`,
      name: newZone.name || 'New Regional Hub',
      city: newZone.city || 'Vijayawada',
      state: newZone.state || 'Andhra Pradesh',
      powerCapacityKw: newZone.powerCapacityKw || 1000,
      contactNumber: newZone.contactNumber,
      operatingHours: newZone.operatingHours || '24/7',
    });
    const z: any = (res as any)?.data || res;
    return {
      id: z.id || z.code,
      code: z.code || z.id,
      name: z.name || newZone.name || 'New Regional Hub',
      address: z.address || `${z.city}, Andhra Pradesh`,
      city: z.city || 'Vijayawada',
      state: z.state || 'Andhra Pradesh',
      totalChargers: z.totalChargers ?? 0,
      availableChargers: 0,
      chargingCount: 0,
      reservedCount: 0,
      maintenanceCount: 0,
      powerCapacityKw: z.powerCapacityKw ?? 1000,
      currentLoadKw: 0,
      todayRevenueINR: 0,
      operatingHours: z.operatingHours || '24/7',
      contactNumber: z.contactNumber || 'N/A',
      status: 'Active',
    };
  }

  /**
   * Charging Points Management
   */
  async getChargingPoints(): Promise<AdminChargingPoint[]> {
    try {
      const res = await adminChargersService.getChargingPoints();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((c: any) => ({
          id: c.id || c.pointCode || c.code,
          pointCode: c.pointCode || c.id || c.code,
          stationName: c.stationName || c.station?.name || 'Charging Station',
          zoneCode: c.zoneCode || c.zone?.code || 'AP-Z01',
          zoneName: c.zoneName || c.zone?.name || 'Andhra Zone',
          city: c.city || 'Vijayawada',
          type: (c.type === 'AC' ? 'AC' : 'DC') as 'AC' | 'DC',
          chargerType: c.chargerType || (c.powerKw >= 60 ? 'DC (Fast)' : 'AC (Standard)'),
          connectorType: c.connectorType || 'CCS2',
          powerKw: c.powerKw || 120,
          status: (c.status || 'Available') as any,
          ratePerKWh: c.ratePerKWh ?? c.ratePerKwh ?? 0,
          utilizationPercent: c.utilizationPercent ?? 0,
          lastPingTime: c.lastPingTime || undefined,
          chargerNumber: c.chargerNumber || 1,
          ocppId: c.ocppId || `OCPP-${c.id}`,
          activeSession: c.activeSession,
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getChargingPoints', e);
    }
    return [];
  }

  async getStations(zoneId?: string | number) {
    return adminZonesStationsService.getStations(zoneId);
  }

  async createChargingPoint(
    newPoint: Partial<AdminChargingPoint> & {
      stationId?: number | null;
      zoneId?: number | null;
      displayName?: string | null;
    }
  ): Promise<AdminChargingPoint> {
    const res = await adminChargersService.createChargingPoint({
      stationId: newPoint.stationId ?? null,
      zoneId: newPoint.zoneId ?? null,
      zoneCode: newPoint.zoneCode || null,
      pointCode: newPoint.pointCode || `CH-${Date.now() % 1000}`,
      chargerNumber: newPoint.chargerNumber ?? null,
      type: newPoint.type || 'DC',
      connectorType: newPoint.connectorType || 'CCS2',
      powerKw: Number(newPoint.powerKw) || 120,
      ocppId: newPoint.ocppId || null,
      displayName: newPoint.displayName || newPoint.stationName || null,
    });
    const c: any = (res as any)?.data || res;
    return {
      id: c.id || c.code,
      pointCode: c.code || c.pointCode || newPoint.pointCode || 'CH-NEW',
      stationName: c.stationName || newPoint.stationName || 'Charging Station',
      zoneCode: c.zoneCode || newPoint.zoneCode || '',
      zoneName: c.zoneName || newPoint.zoneName || '',
      city: c.city || newPoint.city || '',
      type: (c.type || newPoint.type || 'DC') as any,
      chargerType: c.chargerType || newPoint.chargerType || 'DC (Fast)',
      connectorType: c.connectorType || newPoint.connectorType || 'CCS2',
      powerKw: Number(c.powerKw || newPoint.powerKw || 120),
      status: (c.status || 'Available') as any,
      ratePerKWh: Number(c.ratePerKWh ?? c.ratePerKwh ?? newPoint.ratePerKWh ?? 0),
      utilizationPercent: Number(c.utilizationPercent ?? 0),
      lastPingTime: c.lastPingTime || undefined,
      chargerNumber: c.chargerNumber ?? newPoint.chargerNumber ?? 1,
      ocppId: c.ocppId || newPoint.ocppId || '',
    };
  }

  async updateChargingPoint(
    id: string,
    updates: Partial<AdminChargingPoint> & { displayName?: string | null }
  ): Promise<AdminChargingPoint> {
    const res = await adminChargersService.updateChargingPoint(id, {
      status: updates.status,
      powerKw: updates.powerKw,
      connectorType: updates.connectorType,
      ocppId: updates.ocppId,
      displayName: updates.displayName,
      type: updates.type,
    });
    const c: any = (res as any)?.data || res;
    return {
      ...updates,
      id: c.id || id,
      pointCode: c.pointCode || c.code || id,
      stationName: c.stationName || updates.stationName || 'Charging Station',
      zoneCode: c.zoneCode || updates.zoneCode || '',
      city: c.city || updates.city || '',
      type: (c.type || updates.type || 'DC') as any,
      chargerType: c.chargerType || updates.chargerType || 'DC (Fast)',
      connectorType: c.connectorType || updates.connectorType || 'CCS2',
      powerKw: Number(c.powerKw ?? updates.powerKw ?? 120),
      status: (c.status || updates.status || 'Available') as any,
      ratePerKWh: Number(c.ratePerKWh ?? c.ratePerKwh ?? updates.ratePerKWh ?? 0),
      utilizationPercent: c.utilizationPercent ?? updates.utilizationPercent,
      lastPingTime: c.lastPingTime || updates.lastPingTime,
      chargerNumber: c.chargerNumber ?? updates.chargerNumber ?? 1,
      ocppId: c.ocppId ?? updates.ocppId,
    } as AdminChargingPoint;
  }

  async deleteChargingPoint(id: string): Promise<boolean> {
    await adminChargersService.deleteChargingPoint(id);
    return true;
  }

  async validateCharger(chargerRef: string): Promise<any> {
    try {
      return await stationsApiService.validateCharger(chargerRef);
    } catch (e: any) {
      return {
        valid: false,
        chargerId: chargerRef,
        status: 'Unreachable',
        error: e.message || 'Health check failed. Charger is not responding to OCPP ping.',
      };
    }
  }

  /**
   * Users & Vehicles Management
   */
  async getUsers(): Promise<AdminUser[]> {
    try {
      const res = await adminUsersVehiclesService.getUsers();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((u: any) => ({
          id: u.id,
          name: u.fullName || u.name || 'EV Driver',
          email: u.email || 'user@eway.in',
          phone: u.phone || u.phoneNumber || 'N/A',
          city: u.city || 'N/A',
          walletBalanceINR: u.walletBalanceINR ?? u.walletBalance ?? 0,
          totalSessions: u.totalSessions ?? u.totalChargingSessions ?? 0,
          status: (u.status === 'Blocked' ? 'Suspended' : u.status || 'Active') as any,
          joinedAt: u.createdAt ? u.createdAt.slice(0, 10) : '2024-01-01',
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getUsers', e);
    }
    return [];
  }

  async setUserStatus(userId: string, status: 'Active' | 'Blocked' | 'Suspended'): Promise<AdminUser> {
    const res = await adminUsersVehiclesService.setUserStatus(userId, status.toLowerCase());
    const u: any = (res as any)?.data || res;
    return {
      id: u.id || userId,
      name: u.fullName || u.name || 'EV Driver',
      email: u.email || 'user@eway.in',
      phone: u.phone || 'N/A',
      city: u.city || 'N/A',
      walletBalanceINR: u.walletBalanceINR ?? 0,
      totalSessions: 0,
      status: status === 'Blocked' ? 'Suspended' : status,
      joinedAt: '2024-01-01',
    };
  }

  async getVehicles(): Promise<AdminVehicle[]> {
    try {
      const res = await adminUsersVehiclesService.getVehicles();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((v: any) => ({
          id: v.id,
          userId: v.userId || '1',
          ownerName: v.ownerName || v.userName || 'EV Driver',
          ownerPhone: v.ownerPhone || 'N/A',
          licensePlate: v.licensePlate || v.plateNumber || 'N/A',
          make: v.make || 'EV',
          model: v.model || 'Model',
          type: v.vehicleType || v.type || 'CAR',
          connector: v.connectorType || 'CCS2',
          batteryCapacityKWh: v.batteryCapacityKWh || 0,
          isVerified: v.verified ?? v.isVerified ?? true,
          status: (v.status || 'Active') as any,
          createdAt: v.createdAt ? v.createdAt.slice(0, 10) : '2024-01-01',
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getVehicles', e);
    }
    return [];
  }

  async verifyVehicle(vehicleId: string, verified: boolean): Promise<AdminVehicle> {
    const res = await adminUsersVehiclesService.verifyVehicle(vehicleId, verified);
    const v: any = (res as any)?.data || res;
    return {
      id: v.id || vehicleId,
      userId: v.userId || '1',
      ownerName: v.ownerName || 'EV Driver',
      ownerPhone: 'N/A',
      licensePlate: v.licensePlate || 'N/A',
      make: v.make || 'EV',
      model: v.model || 'Model',
      type: 'CAR',
      connector: 'CCS2',
      batteryCapacityKWh: v.batteryCapacityKWh || 0,
      isVerified: verified,
      createdAt: '2024-01-01',
    };
  }

  /**
   * Sessions & Reservations
   */
  async getChargingSessions(): Promise<AdminChargingSession[]> {
    try {
      const res = await adminSessionsReservationsService.getChargingSessions();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((s: any) => ({
          id: s.id || s.sessionNumber,
          sessionNumber: s.sessionNumber || s.id,
          customerName: s.customerName || s.userName || 'EV Driver',
          userName: s.userName || s.customerName || 'EV Driver',
          userId: s.userId || '1',
          vehiclePlate: s.vehiclePlate || 'AP-39-EV-1234',
          vehicleModel: s.vehicleModel || 'Tata Nexon EV',
          vehicleType: (s.vehicleType || 'CAR') as any,
          stationName: s.stationName || 'Vijayawada Central Hub',
          zoneCode: s.zoneCode || 'AP-Z01',
          chargerId: s.chargerId || 'CH-001',
          startTime: s.startTime || s.startedAt || '2026-11-26 10:00',
          startedAt: s.startedAt || s.startTime || '2026-11-26 10:00',
          durationMinutes: s.durationMinutes || 35,
          energyKWh: s.energyKWh || s.energyDeliveredKWh || 24.5,
          energyDeliveredKWh: s.energyDeliveredKWh || s.energyKWh || 24.5,
          totalAmountINR: s.totalAmountINR || s.totalCostINR || 343,
          totalCostINR: s.totalCostINR || s.totalAmountINR || 343,
          status: (s.status || 'Completed') as any,
          paymentStatus: (s.paymentStatus || 'Paid') as any,
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getChargingSessions', e);
    }
    return [];
  }

  async stopChargingSession(sessionId: string): Promise<boolean> {
    await adminSessionsReservationsService.stopSession(sessionId);
    return true;
  }

  async refundChargingSession(sessionId: string, amount?: number, reason?: string): Promise<boolean> {
    await adminSessionsReservationsService.refundSession(sessionId, {
      amountINR: amount,
      reason: reason || 'Admin requested refund',
    });
    return true;
  }

  async getReservations(): Promise<any[]> {
    try {
      const res = await adminSessionsReservationsService.getReservations();
      return (res as any)?.data || res || [];
    } catch (e) {
      console.warn('adminService: using fallback for getReservations', e);
      return [];
    }
  }

  async cancelReservation(reservationId: string, reason?: string): Promise<boolean> {
    await adminSessionsReservationsService.cancelReservation(reservationId, reason);
    return true;
  }

  /**
   * Tariffs & Wallets
   */
  async getTariffs(): Promise<AdminTariffPlan[]> {
    try {
      const res = await adminPricingWalletService.getTariffs();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((t: any) => ({
          id: t.id,
          name: t.name || `${t.zoneCode || 'Global'} ${t.vehicleType || 'EV'} Tariff`,
          type: t.pricingType || t.type || 'Per kWh',
          vehicleType: (t.vehicleType || 'CAR') as any,
          zoneCode: t.zoneCode || 'Global',
          zoneName: t.zoneName || (t.zoneCode === 'Global' ? 'Global Scope' : 'Zone Scope'),
          pricingType: t.pricingType || 'Per kWh',
          ratePerKWhINR: Number(t.ratePerKWhINR ?? t.ratePerKwh ?? 12),
          standardRateINR: Number(t.standardRateINR ?? t.ratePerKwh ?? 12),
          serviceFeeINR: Number(t.serviceFeeINR ?? 10),
          taxGstPercent: Number(t.taxGstPercent ?? 18),
          minChargeINR: Number(t.minChargeINR ?? 20),
          effectiveFrom: t.effectiveFrom || '2024-01-01',
          effectiveTo: t.effectiveTo || '2026-12-31',
          priority: t.priority ?? 2,
          status: (t.status || 'Active') as any,
          lastUpdated: t.updatedAt ? t.updatedAt.slice(0, 10) : '2024-01-01',
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getTariffs', e);
    }
    return [];
  }

  async createTariff(newTariff: Partial<AdminTariffPlan>): Promise<AdminTariffPlan> {
    const res = await adminPricingWalletService.createTariff({
      name: newTariff.name || `${newTariff.zoneCode || 'Global'} Rate`,
      vehicleType: newTariff.vehicleType || 'CAR',
      zoneCode: newTariff.zoneCode || 'Global',
      ratePerKWhINR: Number(newTariff.ratePerKWhINR) || 12,
      serviceFeeINR: Number(newTariff.serviceFeeINR) || 10,
      taxGstPercent: Number(newTariff.taxGstPercent) || 18,
      effectiveFrom: newTariff.effectiveFrom || '2024-01-01',
    });
    const t: any = (res as any)?.data || res;
    return {
      id: t.id || `T-${Date.now() % 1000}`,
      name: t.name || newTariff.name || 'Tariff Plan',
      type: 'Per kWh',
      vehicleType: newTariff.vehicleType || 'CAR',
      zoneCode: newTariff.zoneCode || 'Global',
      zoneName: newTariff.zoneCode === 'Global' ? 'Global Scope' : 'Zone Scope',
      pricingType: 'Per kWh',
      ratePerKWhINR: Number(t.ratePerKwh ?? newTariff.ratePerKWhINR ?? 12),
      standardRateINR: Number(t.ratePerKwh ?? newTariff.ratePerKWhINR ?? 12),
      serviceFeeINR: Number(newTariff.serviceFeeINR ?? 10),
      taxGstPercent: Number(newTariff.taxGstPercent ?? 18),
      minChargeINR: Number(newTariff.minChargeINR ?? 20),
      effectiveFrom: '2024-01-01',
      effectiveTo: '2026-12-31',
      priority: 2,
      status: 'Active',
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
  }

  async updateTariff(id: string, updates: Partial<AdminTariffPlan>): Promise<AdminTariffPlan> {
    const res = await adminPricingWalletService.updateTariff(id, {
      name: updates.name,
      ratePerKWhINR: updates.ratePerKWhINR,
      status: updates.status,
    });
    const t: any = (res as any)?.data || res;
    return {
      ...updates,
      id: t.id || id,
      name: t.name || updates.name || 'Updated Tariff',
      ratePerKWhINR: Number(t.ratePerKwh ?? updates.ratePerKWhINR ?? 12),
    } as AdminTariffPlan;
  }

  async deleteTariff(id: string): Promise<boolean> {
    await adminPricingWalletService.deleteTariff(id);
    return true;
  }

  async getWalletTransactions(): Promise<any[]> {
    try {
      const res = await adminPricingWalletService.getWalletTransactions();
      const list: any = (res as any)?.data || res;
      return list || [];
    } catch (e) {
      console.warn('adminService: using fallback for getWalletTransactions', e);
      return [];
    }
  }

  async adjustWallet(params: { userId: string; amount: number; type: 'credit' | 'debit'; reason: string }): Promise<any> {
    return adminPricingWalletService.adjustWallet({
      customerId: Number(params.userId) || 1,
      direction: params.type,
      amountINR: params.amount,
      reason: params.reason,
    });
  }

  /**
   * Field Engineers & Maintenance
   */
  async getFieldEngineers(): Promise<AdminFieldEngineer[]> {
    try {
      const res = await adminMaintenanceService.getFieldEngineers();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((e: any) => ({
          id: e.id,
          name: e.name || 'Field Engineer',
          email: e.email || 'engineer@powergrid.in',
          phone: e.phone || '+91 98480 00000',
          zoneCode: e.zoneCode || 'AP-Z01',
          zoneName: e.zoneName || 'Vijayawada Central',
          city: e.city || 'Vijayawada',
          status: (e.status || 'Available') as any,
          activeJobs: e.activeJobs ?? 0,
          completedJobs: e.completedJobs ?? 12,
          rating: e.rating ?? 4.8,
          specialization: e.specialization || 'DC Fast Chargers (CCS2 / CHAdeMO)',
          avatar: e.avatar || e.name?.slice(0, 2).toUpperCase() || 'FE',
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getFieldEngineers', e);
    }
    return [];
  }

  async getMaintenanceTickets(): Promise<AdminMaintenanceTicket[]> {
    try {
      const res = await adminMaintenanceService.getMaintenanceTickets();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((t: any) => ({
          id: t.id,
          ticketCode: t.ticketCode || t.code || `MT-${t.id}`,
          chargerId: t.chargerId || t.charger?.id || 'CH-001',
          pointCode: t.pointCode || t.charger?.code || 'CH-001',
          stationName: t.stationName || t.station?.name || 'Vijayawada Central Hub',
          zoneCode: t.zoneCode || 'AP-Z01',
          zoneName: t.zoneName || 'Vijayawada Central',
          city: t.city || 'Vijayawada',
          faultCode: t.faultCode || 'HARDWARE_ALERT',
          issueDescription: t.issueDescription || t.title || t.description || 'Hardware alert inspection',
          description: t.description || t.issueDescription || 'Maintenance incident',
          severity: (t.severity || 'Medium') as any,
          reportedAt: t.reportedAt || t.createdAt?.slice(0, 16) || '2026-11-26 10:00',
          status: (t.status || 'Open') as any,
          assignedTechnician: t.assignedTechnician || t.technician?.name,
          technicianAssigned: t.technicianAssigned || t.technician?.name,
          technicianContact: t.technicianContact || t.technician?.phone,
          technicianId: t.technicianId || t.technician?.id,
          slaMinutes: t.slaMinutes || 120,
          slaRemainingMinutes: t.slaRemainingMinutes || 60,
          slaBreached: t.slaBreached || false,
          priority: (t.priority || 'P2') as any,
          notes: t.notes,
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getMaintenanceTickets', e);
    }
    return [];
  }

  async getMaintenanceTicketById(id: string): Promise<AdminMaintenanceTicket | null> {
    try {
      const res = await adminMaintenanceService.getMaintenanceTicketById(id);
      const t: any = (res as any)?.data || res;
      if (t) {
        return {
          id: t.id,
          ticketCode: t.ticketCode || `MT-${t.id}`,
          chargerId: t.chargerId || 'CH-001',
          pointCode: t.pointCode || 'CH-001',
          stationName: t.stationName || 'Station',
          zoneCode: t.zoneCode || 'AP-Z01',
          zoneName: t.zoneName || 'Zone',
          city: t.city || 'Vijayawada',
          faultCode: t.faultCode || 'HARDWARE_ALERT',
          issueDescription: t.issueDescription || t.title || 'Issue',
          description: t.description || 'Description',
          severity: (t.severity || 'Medium') as any,
          reportedAt: t.reportedAt || '2026-11-26 10:00',
          status: (t.status || 'Open') as any,
          assignedTechnician: t.assignedTechnician,
          technicianAssigned: t.assignedTechnician,
        };
      }
    } catch (e) {
      console.warn('adminService: using fallback for getMaintenanceTicketById', e);
    }
    return null;
  }

  async createMaintenanceTicket(newTicket: Partial<AdminMaintenanceTicket>): Promise<AdminMaintenanceTicket> {
    const res = await adminMaintenanceService.createMaintenanceTicket({
      chargerId: newTicket.chargerId || '1',
      faultCode: newTicket.faultCode || 'ALERT_MANUAL',
      severity: (newTicket.severity as any) || 'Medium',
      issueDescription: newTicket.issueDescription || newTicket.description || 'Manual Ticket',
      notes: newTicket.description || newTicket.issueDescription || 'Created by Admin',
    });
    const t: any = (res as any)?.data || res;
    return {
      id: t.id || `MNT-${Date.now() % 1000}`,
      ticketCode: t.ticketCode || newTicket.ticketCode || `MT-${Date.now() % 1000}`,
      chargerId: newTicket.chargerId || 'CH-001',
      pointCode: newTicket.pointCode || 'CH-001',
      stationName: newTicket.stationName || 'Vijayawada Central Hub',
      zoneCode: newTicket.zoneCode || 'AP-Z01',
      zoneName: newTicket.zoneName || 'Vijayawada Central',
      city: newTicket.city || 'Vijayawada',
      faultCode: newTicket.faultCode || 'ALERT_MANUAL',
      issueDescription: newTicket.issueDescription || 'Manual ticket',
      description: newTicket.description || 'Manual ticket',
      severity: (newTicket.severity || 'Medium') as any,
      reportedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Open',
      slaMinutes: 120,
      slaRemainingMinutes: 120,
      slaBreached: false,
      priority: 'P2',
    };
  }

  async updateMaintenanceTicket(id: string, updates: Partial<AdminMaintenanceTicket>): Promise<AdminMaintenanceTicket> {
    const res = await adminMaintenanceService.updateMaintenanceTicket(id, {
      severity: updates.severity as any,
      issueDescription: updates.description,
    });
    const t: any = (res as any)?.data || res;
    return {
      ...updates,
      id: t.id || id,
      ticketCode: t.ticketCode || id,
    } as AdminMaintenanceTicket;
  }

  async assignTechnician(ticketId: string, technician: { name: string; contact?: string; id?: string }): Promise<AdminMaintenanceTicket> {
    const res = await adminMaintenanceService.assignTicket(ticketId, {
      technicianId: technician.id,
      engineerCode: technician.name,
    });
    const t: any = (res as any)?.data || res;
    return {
      id: t.id || ticketId,
      ticketCode: t.ticketCode || ticketId,
      assignedTechnician: technician.name,
      technicianAssigned: technician.name,
      technicianContact: technician.contact,
      technicianId: technician.id,
      status: 'In Progress',
    } as AdminMaintenanceTicket;
  }

  async resolveMaintenanceTicket(ticketId: string, resolutionNotes?: string): Promise<AdminMaintenanceTicket> {
    const res = await adminMaintenanceService.resolveTicket(ticketId, resolutionNotes || 'Resolved by field engineer');
    const t: any = (res as any)?.data || res;
    return {
      id: t.id || ticketId,
      ticketCode: t.ticketCode || ticketId,
      status: 'Resolved',
    } as AdminMaintenanceTicket;
  }

  async addTicketTimelineNote(ticketId: string, note: string): Promise<any> {
    return adminMaintenanceService.addTicketNote(ticketId, note);
  }

  /**
   * Support Tickets (Admin)
   */
  async getSupportTickets(): Promise<any[]> {
    try {
      const res = await adminSupportSettingsAuditService.getSupportTickets();
      return (res as any)?.data || res || [];
    } catch (e) {
      console.warn('adminService: using fallback for getSupportTickets', e);
      return [];
    }
  }

  async replySupportTicket(ticketId: string, message: string): Promise<any> {
    return adminSupportSettingsAuditService.replySupportTicket(ticketId, message);
  }

  async updateSupportTicket(ticketId: string, status?: string): Promise<any> {
    return adminSupportSettingsAuditService.updateSupportTicket(ticketId, { status: status || null });
  }

  /**
   * Settings & Audit Logs
   */
  async getSettings(): Promise<any> {
    try {
      const res = await adminSupportSettingsAuditService.getSettings();
      return (res as any)?.data || res;
    } catch (e) {
      console.warn('adminService: using fallback for getSettings', e);
      return {};
    }
  }

  async updateSettings(payload: any): Promise<any> {
    return adminSupportSettingsAuditService.updateSettings(payload);
  }

  async getAuditLogs(): Promise<AdminAuditLog[]> {
    try {
      const res = await adminSupportSettingsAuditService.getAuditLogs();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((a: any) => ({
          id: a.id || `A-${Date.now()}`,
          actor: a.actor || a.adminName || 'Super Admin',
          adminName: a.adminName || a.actor || 'Super Admin',
          adminRole: a.adminRole || a.role || 'Administrator',
          adminEmail: a.adminEmail || 'admin@powergrid.in',
          role: a.role || a.adminRole || 'Super Admin',
          actorRole: a.actorRole || 'Administrator',
          action: a.action || 'System action executed',
          actionType: a.actionType || 'Updated',
          module: a.module || 'System',
          target: a.target || a.recordId || 'Network',
          record: a.record || a.target || 'Record',
          recordId: a.recordId || a.id || 'REC',
          details: a.details || 'Audit event captured',
          ipAddress: a.ipAddress || '192.168.1.10',
          device: a.device || 'Admin Console',
          timestamp: a.timestamp || new Date().toISOString(),
          dateOnly: a.dateOnly || new Date().toISOString().slice(0, 10),
          timeOnly: a.timeOnly || '10:00:00',
          severity: (a.severity || 'Notice') as any,
          status: (a.status || 'Success') as any,
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getAuditLogs', e);
    }
    return [];
  }

  /**
   * Roles & Permissions
   */
  async getPermissionsCatalog(): Promise<PermissionDefinition[]> {
    try {
      const res = await rolesPermissionsApiService.getPermissions();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((p: any) => ({
          id: p.id || p.code,
          code: p.code || p.id,
          name: p.name || p.code,
          description: p.description || '',
          category: p.category || 'General',
          isDangerous: p.isDangerous || false,
        }));
      }
    } catch (e) {
      console.warn('adminService: using local catalog for getPermissionsCatalog', e);
    }
    return [...PERMISSIONS_CATALOG];
  }

  async getRoles(): Promise<AdminRolePermission[]> {
    try {
      const res = await rolesPermissionsApiService.getRoles();
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((r: any) => ({
          id: r.id,
          name: r.name,
          code: r.code || `ROLE_${r.name?.toUpperCase().replace(/\s+/g, '_')}`,
          type: (r.type || 'Custom') as any,
          accessLevel: (r.accessLevel || 'Operational') as any,
          userCount: r.userCount ?? r.staffCount ?? 2,
          description: r.description || '',
          permissions: r.permissions || ['VIEW_ZONES', 'VIEW_SESSIONS'],
          isSystem: r.isSystem || false,
          isProtected: r.isProtected || false,
          status: (r.status || 'Active') as any,
          lastModified: r.updatedAt ? r.updatedAt.slice(0, 10) : '2026-09-15',
          modifiedBy: r.modifiedBy || 'Super Admin',
          createdAt: r.createdAt ? r.createdAt.slice(0, 10) : '2024-01-01',
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getRoles', e);
    }
    return [];
  }

  async getRoleById(id: string): Promise<AdminRolePermission | null> {
    try {
      const res = await rolesPermissionsApiService.getRoleById(id);
      const r: any = (res as any)?.data || res;
      if (r) {
        return {
          id: r.id,
          name: r.name,
          code: r.code || `ROLE_${r.name?.toUpperCase().replace(/\s+/g, '_')}`,
          type: (r.type || 'Custom') as any,
          accessLevel: (r.accessLevel || 'Operational') as any,
          userCount: r.userCount ?? 1,
          description: r.description || '',
          permissions: r.permissions || [],
          isSystem: r.isSystem || false,
          isProtected: r.isProtected || false,
          status: (r.status || 'Active') as any,
          lastModified: '2026-09-15',
          modifiedBy: 'Super Admin',
          createdAt: '2024-01-01',
        };
      }
    } catch (e) {
      console.warn('adminService: using fallback for getRoleById', e);
    }
    return null;
  }

  async createRole(newRole: Partial<AdminRolePermission>): Promise<AdminRolePermission> {
    const res = await rolesPermissionsApiService.createRole({
      name: newRole.name || 'Custom Role',
      description: newRole.description || '',
      permissions: newRole.permissions || ['VIEW_ZONES'],
      accessLevel: newRole.accessLevel || 'Operational',
    });
    const r: any = (res as any)?.data || res;
    return {
      id: r.id || `role_${Date.now() % 100}`,
      name: r.name || newRole.name || 'Custom Role',
      code: r.code || `ROLE_${(newRole.name || 'CUSTOM').toUpperCase().replace(/\s+/g, '_')}`,
      type: 'Custom',
      accessLevel: (newRole.accessLevel || 'Operational') as any,
      userCount: 0,
      description: newRole.description || '',
      permissions: newRole.permissions || ['VIEW_ZONES'],
      isSystem: false,
      isProtected: false,
      status: 'Active',
      lastModified: new Date().toISOString().slice(0, 10),
      modifiedBy: 'Super Admin',
      createdAt: new Date().toISOString().slice(0, 10),
    };
  }

  async updateRole(id: string, updates: Partial<AdminRolePermission>): Promise<AdminRolePermission> {
    const res = await rolesPermissionsApiService.updateRole(id, {
      name: updates.name,
      description: updates.description,
      permissions: updates.permissions,
      status: updates.status,
    });
    const r: any = (res as any)?.data || res;
    return {
      ...updates,
      id: r.id || id,
      name: r.name || updates.name || 'Role',
    } as AdminRolePermission;
  }

  async deleteRole(id: string): Promise<boolean> {
    await rolesPermissionsApiService.deleteRole(id);
    return true;
  }

  async getStaffMembers(roleId?: string): Promise<RoleStaffMember[]> {
    try {
      const res = await rolesPermissionsApiService.getStaff(roleId);
      const list: any = (res as any)?.data || res;
      if (Array.isArray(list) && list.length > 0) {
        return list.map((s: any) => ({
          id: s.id,
          name: s.name || s.fullName || 'Staff Member',
          email: s.email || 'staff@powergrid.in',
          roleId: s.roleId || s.role?.id || 'role_02',
          roleName: s.roleName || s.role?.name || 'Staff Role',
          department: s.department || 'Operations',
          city: s.city || 'Vijayawada',
          status: (s.status || 'Active') as any,
          twoFactorEnabled: s.twoFactorEnabled ?? true,
          assignedAt: s.assignedAt || '2024-01-01',
          avatar: s.avatar || s.name?.slice(0, 2).toUpperCase() || 'ST',
        }));
      }
    } catch (e) {
      console.warn('adminService: using fallback for getStaffMembers', e);
    }
    return [];
  }

  async assignStaffRole(staffId: string, newRoleId: string): Promise<RoleStaffMember> {
    const res = await rolesPermissionsApiService.assignStaffRole(staffId, Number(newRoleId) || 1);
    const s: any = (res as any)?.data || res;
    return {
      id: s.id || staffId,
      name: s.name || 'Staff Member',
      email: s.email || 'staff@powergrid.in',
      roleId: newRoleId,
      roleName: s.roleName || 'Assigned Role',
      department: s.department || 'Operations',
      city: s.city || 'Vijayawada',
      status: 'Active',
      twoFactorEnabled: true,
      assignedAt: new Date().toISOString().slice(0, 10),
      avatar: 'ST',
    };
  }

  async updateStaffStatus(staffId: string, status: string): Promise<any> {
    return rolesPermissionsApiService.setStaffStatus(
      staffId,
      status.toLowerCase() === 'active' ? 'active' : 'inactive'
    );
  }

  /**
   * Reports Data & Export Sessions CSV
   */
  async getReportsData(
    period: string = '6M',
    startDate: string = '2024-07-01',
    endDate: string = '2024-12-31'
  ): Promise<AdminReportsData> {
    try {
      const res = await adminDashboardService.getReports({ period, startDate, endDate });
      const data: any = (res as any)?.data || res;
      if (data && data.monthlyMetrics) {
        return data as AdminReportsData;
      }
    } catch (e) {
      console.warn('adminService: backend getReports unavailable, deriving from live entities', e);
    }

    // Derive strictly from live backend entities (zones and charging sessions)
    const [zones, sessions] = await Promise.all([
      this.getZones().catch(() => []),
      this.getChargingSessions().catch(() => []),
    ]);

    const zonePerformance = zones.map((z) => {
      const zoneSessions = sessions.filter((s) => s.stationName?.includes(z.name) || s.zoneCode === z.code);
      const totalKwh = zoneSessions.reduce((acc, s) => acc + (s.energyDeliveredKWh || s.energyKWh || 0), 0);
      const totalRev = zoneSessions.reduce((acc, s) => acc + (s.totalAmountINR || s.totalCostINR || 0), 0);
      const utilPercent = z.totalChargers > 0
        ? Math.min(100, Math.round(((z.chargingCount + (z.reservedCount || 0)) / z.totalChargers) * 100))
        : 0;
      return {
        zoneCode: z.code,
        zoneName: z.name,
        sessions: zoneSessions.length,
        energyKWh: Math.round(totalKwh),
        revenueINR: Math.round(totalRev),
        utilizationPercent: utilPercent,
        performance: (utilPercent > 70 ? 'High' : utilPercent > 40 ? 'Moderate' : 'Low') as 'High' | 'Moderate' | 'Low',
      };
    });

    const totalRevenueINR = zonePerformance.reduce((acc, z) => acc + z.revenueINR, 0);
    const totalEnergyKWh = zonePerformance.reduce((acc, z) => acc + z.energyKWh, 0);
    const totalSessions = zonePerformance.reduce((acc, z) => acc + z.sessions, 0);
    const avgUtilizationPercent = zonePerformance.length > 0
      ? Math.round(zonePerformance.reduce((acc, z) => acc + z.utilizationPercent, 0) / zonePerformance.length)
      : 0;

    const carSessions = sessions.filter((s) => s.vehicleType?.toUpperCase() === 'CAR');
    const bikeSessions = sessions.filter((s) => s.vehicleType?.toUpperCase() === 'BIKE');
    const busSessions = sessions.filter((s) => s.vehicleType?.toUpperCase() === 'BUS');

    const vehicleCategories: AdminVehicleCategoryReport[] = [
      {
        category: 'CAR',
        sessions: carSessions.length,
        energyKWh: Math.round(carSessions.reduce((acc, s) => acc + (s.energyDeliveredKWh || s.energyKWh || 0), 0)),
        revenueINR: Math.round(carSessions.reduce((acc, s) => acc + (s.totalAmountINR || s.totalCostINR || 0), 0)),
        progressPercent: totalSessions > 0 ? Math.round((carSessions.length / totalSessions) * 100) : 0,
      },
      {
        category: 'BIKE',
        sessions: bikeSessions.length,
        energyKWh: Math.round(bikeSessions.reduce((acc, s) => acc + (s.energyDeliveredKWh || s.energyKWh || 0), 0)),
        revenueINR: Math.round(bikeSessions.reduce((acc, s) => acc + (s.totalAmountINR || s.totalCostINR || 0), 0)),
        progressPercent: totalSessions > 0 ? Math.round((bikeSessions.length / totalSessions) * 100) : 0,
      },
      {
        category: 'BUS',
        sessions: busSessions.length,
        energyKWh: Math.round(busSessions.reduce((acc, s) => acc + (s.energyDeliveredKWh || s.energyKWh || 0), 0)),
        revenueINR: Math.round(busSessions.reduce((acc, s) => acc + (s.totalAmountINR || s.totalCostINR || 0), 0)),
        progressPercent: totalSessions > 0 ? Math.round((busSessions.length / totalSessions) * 100) : 0,
      },
    ];

    const monthlyMetrics = [
      {
        month: new Date().toLocaleString('en-US', { month: 'short' }),
        revenueINR: totalRevenueINR,
        energyKWh: totalEnergyKWh,
        carSessions: carSessions.length,
        bikeSessions: bikeSessions.length,
        busSessions: busSessions.length,
      },
    ];

    return {
      period,
      startDate,
      endDate,
      monthlyMetrics,
      vehicleCategories,
      zonePerformance,
      summary: {
        totalRevenueINR,
        totalEnergyKWh,
        totalSessions,
        avgUtilizationPercent,
      },
    };
  }

  async exportSessionsCsv(params?: { startDate?: string; endDate?: string }): Promise<void> {
    return adminDashboardService.exportSessionsCsv(params);
  }

  /**
   * OCPP Live Simulator Helper
   */
  async triggerOcppHeartbeat(chargerId: string): Promise<any> {
    return ocppGatewayApiService.sendHeartbeat({ chargerId });
  }

  async triggerOcppStatusNotification(chargerId: string, status: string, errorCode?: string): Promise<any> {
    const validStatus = (['Available', 'Charging', 'Faulted', 'Unavailable'].includes(status)
      ? status
      : 'Available') as 'Available' | 'Charging' | 'Faulted' | 'Unavailable';

    return ocppGatewayApiService.sendStatusNotification({
      chargerId,
      status: validStatus,
      errorCode: errorCode || 'NoError',
    });
  }

  async triggerOcppMeterValues(chargerId: string, energyKwh: number, powerKw?: number): Promise<any> {
    return ocppGatewayApiService.sendMeterValues({
      sessionNumber: chargerId,
      energyDeliveredKwh: energyKwh,
      powerKw: powerKw || 120,
    });
  }
}

export const adminService = new AdminService();
