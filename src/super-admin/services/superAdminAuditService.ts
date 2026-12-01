import { SuperAdminAuditLog } from '../types/superAdmin';

const AUDIT_STORAGE_KEY = 'vg_super_admin_audit_logs_v1';

const INITIAL_AUDIT_LOGS: SuperAdminAuditLog[] = [];

class SuperAdminAuditService {
  private getStoredLogs(): SuperAdminAuditLog[] {
    try {
      const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(INITIAL_AUDIT_LOGS));
        return INITIAL_AUDIT_LOGS;
      }
      return JSON.parse(raw) as SuperAdminAuditLog[];
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  }

  private saveLogs(logs: SuperAdminAuditLog[]): void {
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to persist audit log', e);
    }
  }

  public getLogs(filter?: {
    module?: string;
    actionType?: string;
    searchTerm?: string;
    startDate?: string;
    endDate?: string;
  }): SuperAdminAuditLog[] {
    let logs = this.getStoredLogs();

    if (!filter) return logs;

    if (filter.module && filter.module !== 'ALL') {
      logs = logs.filter((l) => l.module === filter.module);
    }

    if (filter.actionType && filter.actionType !== 'ALL') {
      logs = logs.filter((l) => l.actionType === filter.actionType);
    }

    if (filter.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      logs = logs.filter(
        (l) =>
          l.action.toLowerCase().includes(term) ||
          l.details.toLowerCase().includes(term) ||
          (l.targetResource && l.targetResource.toLowerCase().includes(term)) ||
          l.actor.toLowerCase().includes(term)
      );
    }

    if (filter.startDate) {
      logs = logs.filter((l) => l.isoDate >= filter.startDate!);
    }

    if (filter.endDate) {
      logs = logs.filter((l) => l.isoDate <= filter.endDate!);
    }

    return logs;
  }

  public logAction(entry: {
    actor?: string;
    action: string;
    actionType: SuperAdminAuditLog['actionType'];
    module: SuperAdminAuditLog['module'];
    targetResource?: string;
    details: string;
    ipAddress?: string;
    status?: 'Success' | 'Failed' | 'Warning';
  }): SuperAdminAuditLog {
    const logs = this.getStoredLogs();
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const formatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const newLog: SuperAdminAuditLog = {
      id: `AUD-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: formatted,
      isoDate: now.toISOString(),
      actor: entry.actor || 'Super Admin Executive',
      actorRole: 'SUPER_ADMIN',
      action: entry.action,
      actionType: entry.actionType,
      module: entry.module,
      targetResource: entry.targetResource,
      details: entry.details,
      ipAddress: entry.ipAddress || '192.168.0.5',
      status: entry.status || 'Success',
    };

    logs.unshift(newLog);
    // Keep last 500 audit entries
    const trimmed = logs.slice(0, 500);
    this.saveLogs(trimmed);
    return newLog;
  }

  public clearAllLogs(): void {
    localStorage.removeItem(AUDIT_STORAGE_KEY);
  }
}

export const superAdminAuditService = new SuperAdminAuditService();
