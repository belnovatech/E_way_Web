import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import {
  unwrapListResponse,
  unwrapObjectResponse,
  triggerBlobDownload,
} from '../../utils/responseFormatter';
import {
  AuthoritativeLedgerRecord,
  PaymentIntent,
  PaymentVerificationResult,
} from '../../../types/payment';

export interface WalletTransactionsQuery {
  type?: string;
  status?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

export interface ConfirmTopupPayload {
  paymentId: number;
  methodType: 'card' | 'upi' | 'netbanking' | 'wallet' | 'saved';
  savedMethodId?: number | null;
  upiVpa?: string | null;
  cardBrand?: string | null;
  cardLast4?: string | null;
  bankCode?: string | null;
  bankName?: string | null;
  walletProvider?: string | null;
  simulateFailure?: boolean;
  failureReason?: string | null;
}

export const walletApiService = {
  async getBalance(): Promise<{ balance: number; balanceINR?: number }> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.WALLET.BALANCE);
    return unwrapObjectResponse<{ balance: number; balanceINR?: number }>(res, ['wallet']);
  },

  async getTransactions(
    params?: WalletTransactionsQuery
  ): Promise<AuthoritativeLedgerRecord[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.WALLET.TRANSACTIONS, {
      params: params as Record<string, string | number | undefined>,
    });
    return unwrapListResponse<AuthoritativeLedgerRecord>(res);
  },

  async downloadStatementCsv(params?: { from?: string; to?: string }): Promise<void> {
    const { blob, filename } = await httpClient.downloadBlob(
      API_ENDPOINTS.WALLET.STATEMENT_CSV,
      { params }
    );
    triggerBlobDownload(
      blob,
      filename || `eway_wallet_statement_${new Date().toISOString().slice(0, 10)}.csv`
    );
  },

  createTopupIntent(amountINR: number): Promise<PaymentIntent> {
    return httpClient.post<PaymentIntent>(API_ENDPOINTS.WALLET.TOPUP_INTENTS, {
      amountINR,
    });
  },

  confirmTopup(payload: ConfirmTopupPayload): Promise<PaymentVerificationResult> {
    return httpClient.post<PaymentVerificationResult>(
      API_ENDPOINTS.WALLET.TOPUP_CONFIRM,
      payload
    );
  },
};
