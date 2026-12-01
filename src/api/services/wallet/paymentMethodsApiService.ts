import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { SavedPaymentMethod } from '../../../types/payment';

export interface AddCardPayload {
  cardholderName: string;
  cardNumber: string;
  expiryMonth: number;
  expiryYear: number;
  setDefault?: boolean;
}

export interface AddUpiPayload {
  vpa: string;
  setDefault?: boolean;
}

export interface AddNetbankingPayload {
  bankCode: string;
  bankName: string;
  setDefault?: boolean;
}

export const paymentMethodsApiService = {
  async getPaymentMethods(): Promise<SavedPaymentMethod[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.WALLET.PAYMENT_METHODS);
    return unwrapListResponse<SavedPaymentMethod>(res);
  },

  addCard(payload: AddCardPayload): Promise<SavedPaymentMethod> {
    return httpClient.post<SavedPaymentMethod>(
      API_ENDPOINTS.WALLET.ADD_CARD,
      payload
    );
  },

  addUpi(payload: AddUpiPayload): Promise<SavedPaymentMethod> {
    return httpClient.post<SavedPaymentMethod>(
      API_ENDPOINTS.WALLET.ADD_UPI,
      payload
    );
  },

  addNetbanking(payload: AddNetbankingPayload): Promise<SavedPaymentMethod> {
    return httpClient.post<SavedPaymentMethod>(
      API_ENDPOINTS.WALLET.ADD_NETBANKING,
      payload
    );
  },

  setDefaultMethod(methodId: string | number): Promise<SavedPaymentMethod> {
    return httpClient.post<SavedPaymentMethod>(
      API_ENDPOINTS.WALLET.SET_DEFAULT_METHOD(methodId)
    );
  },

  deleteMethod(methodId: string | number): Promise<{ success?: boolean; message?: string }> {
    return httpClient.delete<{ success?: boolean; message?: string }>(
      API_ENDPOINTS.WALLET.DELETE_METHOD(methodId)
    );
  },
};
