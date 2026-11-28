import { AuthoritativeLedgerRecord, PaymentVerificationResult } from '../types/payment';
import { WalletTransaction } from '../types/customer';
import {
  walletApiService,
  WalletTransactionsQuery,
} from '../api/services/wallet/walletApiService';

const LEDGER_STORAGE_KEY = 'vg_authoritative_ledger_v2';
const WALLET_BALANCE_KEY = 'vg_authoritative_balance_v2';

type WalletListener = (balance: number, ledger: AuthoritativeLedgerRecord[]) => void;

class AuthoritativeWalletService {
  private ledger: AuthoritativeLedgerRecord[] = [];
  private balance: number = 0;
  private listeners: Set<WalletListener> = new Set();

  constructor() {
    this.restoreCache();
  }

  private restoreCache(): void {
    try {
      const stored = localStorage.getItem(LEDGER_STORAGE_KEY);
      if (stored) {
        this.ledger = JSON.parse(stored);
      }
      const storedBal = localStorage.getItem(WALLET_BALANCE_KEY);
      if (storedBal !== null && !isNaN(Number(storedBal))) {
        this.balance = Number(storedBal);
      }
    } catch {
      this.ledger = [];
      this.balance = 0;
    }
  }

  private persistCache(): void {
    try {
      localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(this.ledger));
      localStorage.setItem(WALLET_BALANCE_KEY, String(this.balance));
      sessionStorage.setItem(
        'vg_customer_transactions',
        JSON.stringify(this.toWalletTransactions())
      );
      const prof = sessionStorage.getItem('vg_customer_profile');
      if (prof) {
        const parsed = JSON.parse(prof);
        parsed.walletBalance = this.balance;
        sessionStorage.setItem('vg_customer_profile', JSON.stringify(parsed));
      }
    } catch {
      // ignore
    }
  }

  private notify(): void {
    this.listeners.forEach((l) => l(this.balance, [...this.ledger]));
    window.dispatchEvent(
      new CustomEvent('voltgrid_wallet_updated', {
        detail: { balance: this.balance, ledger: this.ledger },
      })
    );
  }

  public hydrateBalance(balance: number): void {
    if (typeof balance === 'number' && !isNaN(balance)) {
      this.balance = balance;
      this.persistCache();
      this.notify();
    }
  }

  public async syncFromBackend(params?: WalletTransactionsQuery): Promise<{
    balance: number;
    records: AuthoritativeLedgerRecord[];
  }> {
    const [balRes, txns] = await Promise.all([
      walletApiService.getBalance(),
      walletApiService.getTransactions(params),
    ]);
    this.balance = Number(balRes.balance ?? balRes.balanceINR ?? 0);
    this.ledger = txns;
    this.persistCache();
    this.notify();
    return { balance: this.balance, records: [...this.ledger] };
  }

  public subscribe(listener: WalletListener): () => void {
    this.listeners.add(listener);
    listener(this.balance, [...this.ledger]);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getBalance(): number {
    return this.balance;
  }

  public getAllRecords(): AuthoritativeLedgerRecord[] {
    return [...this.ledger];
  }

  public toWalletTransactions(): WalletTransaction[] {
    return this.ledger.map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      description: r.description,
      amountINR: r.amountINR,
      date: r.date,
      status: r.status,
      balanceAfterINR: r.balanceAfterINR,
      paymentMethod: r.paymentMethod,
    }));
  }

  public async syncAfterTopup(verification: PaymentVerificationResult): Promise<{
    balance: number;
    record: AuthoritativeLedgerRecord;
  }> {
    const { balance, records } = await this.syncFromBackend();
    const matched =
      records.find((r) => r.referenceId === verification.transactionId) || records[0];
    return {
      balance,
      record: matched || {
        id: verification.transactionId,
        referenceId: verification.transactionId,
        gatewayReferenceId: verification.gatewayReferenceId,
        type: 'recharge',
        category: 'wallet_topup',
        title: 'Wallet Top-up',
        description: verification.paymentDetailsSummary,
        amountINR: verification.amountINR,
        balanceBeforeINR: Math.max(0, balance - verification.amountINR),
        balanceAfterINR: balance,
        date: verification.timestamp,
        isoDate: verification.timestamp,
        status: 'Success',
        paymentMethod: verification.paymentMethod,
        invoiceNumber: verification.receiptNumber,
        customerName: '',
        customerPhone: '',
      },
    };
  }

  public queryLedger(options: {
    filter?: 'all' | 'recharge' | 'charging' | 'refund' | 'failed';
    search?: string;
    page?: number;
    pageSize?: number;
    sort?: 'newest' | 'oldest' | 'amount_high' | 'amount_low';
  }): {
    records: AuthoritativeLedgerRecord[];
    total: number;
    page: number;
    totalPages: number;
    summary: {
      totalRecharged: number;
      chargingSpend: number;
      refunds: number;
      sessionsCount: number;
    };
  } {
    const {
      filter = 'all',
      search = '',
      page = 1,
      pageSize = 10,
      sort = 'newest',
    } = options;

    let items = [...this.ledger];

    let totalRecharged = 0;
    let chargingSpend = 0;
    let refunds = 0;
    let sessionsCount = 0;

    this.ledger.forEach((tx) => {
      const amt = Number(tx.amountINR) || 0;
      const t = (tx.type || '').toLowerCase();
      if (t === 'recharge' || t === 'credit') {
        totalRecharged += amt;
      } else if (t === 'charging' || t === 'debit') {
        chargingSpend += amt;
        sessionsCount += 1;
      } else if (t === 'refund') {
        refunds += amt;
      }
    });

    if (filter !== 'all') {
      items = items.filter((r) => {
        const t = (r.type || '').toLowerCase();
        if (filter === 'recharge') return t === 'recharge' || t === 'credit';
        if (filter === 'charging') return t === 'charging' || t === 'debit';
        if (filter === 'refund') return t === 'refund';
        if (filter === 'failed') return r.status === 'Failed';
        return true;
      });
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (r) =>
          (r.id || '').toLowerCase().includes(q) ||
          (r.referenceId || '').toLowerCase().includes(q) ||
          (r.title || '').toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q) ||
          (r.paymentMethod || '').toLowerCase().includes(q) ||
          (r.metadata?.stationName && r.metadata.stationName.toLowerCase().includes(q))
      );
    }

    if (sort === 'oldest') {
      items.sort(
        (a, b) =>
          new Date(a.isoDate || a.date).getTime() -
          new Date(b.isoDate || b.date).getTime()
      );
    } else if (sort === 'amount_high') {
      items.sort((a, b) => b.amountINR - a.amountINR);
    } else if (sort === 'amount_low') {
      items.sort((a, b) => a.amountINR - b.amountINR);
    } else {
      items.sort(
        (a, b) =>
          new Date(b.isoDate || b.date).getTime() -
          new Date(a.isoDate || a.date).getTime()
      );
    }

    const total = items.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const curPage = Math.max(1, Math.min(page, totalPages));
    const startIdx = (curPage - 1) * pageSize;
    const paginated = items.slice(startIdx, startIdx + pageSize);

    return {
      records: paginated,
      total,
      page: curPage,
      totalPages,
      summary: {
        totalRecharged: Math.round(totalRecharged),
        chargingSpend: Math.round(chargingSpend),
        refunds: Math.round(refunds),
        sessionsCount,
      },
    };
  }

  public async downloadCsvStatement(params?: {
    from?: string;
    to?: string;
  }): Promise<void> {
    await walletApiService.downloadStatementCsv(params);
  }
}

export const authoritativeWalletService = new AuthoritativeWalletService();
export const walletService = authoritativeWalletService;
