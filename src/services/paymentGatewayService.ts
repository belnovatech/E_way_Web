import {
  CardBrand,
  CardDetails,
  UpiDetails,
  DigitalWalletDetails,
  NetBankingDetails,
  SavedPaymentMethod,
  PaymentIntent,
  PaymentVerificationResult,
} from '../types/payment';
import { paymentMethodsApiService } from '../api/services/wallet/paymentMethodsApiService';
import { walletApiService } from '../api/services/wallet/walletApiService';

export interface BankOption {
  code: string;
  name: string;
  popular?: boolean;
  shortName: string;
}

export const POPULAR_BANKS: BankOption[] = [
  { code: 'HDFC', name: 'HDFC Bank', popular: true, shortName: 'HDFC' },
  { code: 'ICICI', name: 'ICICI Bank', popular: true, shortName: 'ICICI' },
  { code: 'SBI', name: 'State Bank of India', popular: true, shortName: 'SBI' },
  { code: 'AXIS', name: 'Axis Bank', popular: true, shortName: 'Axis' },
  { code: 'KOTAK', name: 'Kotak Mahindra Bank', popular: true, shortName: 'Kotak' },
  { code: 'PNB', name: 'Punjab National Bank', popular: true, shortName: 'PNB' },
  { code: 'BOB', name: 'Bank of Baroda', popular: false, shortName: 'BOB' },
  { code: 'CANARA', name: 'Canara Bank', popular: false, shortName: 'Canara' },
  { code: 'INDUSIND', name: 'IndusInd Bank', popular: false, shortName: 'IndusInd' },
  { code: 'YES', name: 'YES Bank', popular: false, shortName: 'YES' },
  { code: 'IDFC', name: 'IDFC FIRST Bank', popular: false, shortName: 'IDFC First' },
  { code: 'UNION', name: 'Union Bank of India', popular: false, shortName: 'Union' },
];

export function detectCardBrand(cardNumber: string): CardBrand {
  const clean = cardNumber.replace(/\D/g, '');
  if (/^4/.test(clean)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(clean)) return 'mastercard';
  if (/^6(0|5|44|45|52)/.test(clean) || /^508[5-9]/.test(clean) || /^6521/.test(clean)) return 'rupay';
  if (/^3[47]/.test(clean)) return 'amex';
  if (/^(5018|5020|5038|5893|6304|6759|6761|6762|6763)/.test(clean)) return 'maestro';
  return 'unknown';
}

export function validateLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits.charAt(i), 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n = (n % 10) + 1;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function validateExpiry(monthStr: string, yearStr: string): boolean {
  const month = parseInt(monthStr, 10);
  let year = parseInt(yearStr, 10);
  if (isNaN(month) || isNaN(year) || month < 1 || month > 12) return false;

  if (yearStr.length === 2) {
    year += 2000;
  }

  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;

  if (year < curYear) return false;
  if (year === curYear && month < curMonth) return false;
  if (year > curYear + 25) return false;

  return true;
}

export function validateUpiVpa(vpa: string): boolean {
  if (!vpa || typeof vpa !== 'string') return false;
  const regex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
  return regex.test(vpa.trim());
}

class PaymentGatewayService {
  private savedMethods: SavedPaymentMethod[] = [];

  public async fetchSavedMethods(): Promise<SavedPaymentMethod[]> {
    const methods = await paymentMethodsApiService.getPaymentMethods();
    this.savedMethods = methods;
    return [...methods];
  }

  public getSavedMethods(): SavedPaymentMethod[] {
    return [...this.savedMethods];
  }

  public async addSavedCard(
    card: CardDetails,
    setDefault: boolean = false
  ): Promise<SavedPaymentMethod> {
    let year = parseInt(card.expiryYear, 10);
    if (year < 100) year += 2000;
    const created = await paymentMethodsApiService.addCard({
      cardholderName: card.cardholderName.trim(),
      cardNumber: card.cardNumber.replace(/\D/g, ''),
      expiryMonth: parseInt(card.expiryMonth, 10),
      expiryYear: year,
      setDefault,
    });
    await this.fetchSavedMethods();
    return created;
  }

  public async addSavedUpi(
    vpa: string,
    setDefault: boolean = false
  ): Promise<SavedPaymentMethod> {
    const created = await paymentMethodsApiService.addUpi({
      vpa: vpa.trim().toLowerCase(),
      setDefault,
    });
    await this.fetchSavedMethods();
    return created;
  }

  public async addSavedNetbanking(
    bankCode: string,
    bankName: string,
    setDefault: boolean = false
  ): Promise<SavedPaymentMethod> {
    const created = await paymentMethodsApiService.addNetbanking({
      bankCode,
      bankName,
      setDefault,
    });
    await this.fetchSavedMethods();
    return created;
  }

  public async setDefaultMethod(id: string): Promise<boolean> {
    await paymentMethodsApiService.setDefaultMethod(id);
    await this.fetchSavedMethods();
    return true;
  }

  public async deleteSavedMethod(id: string): Promise<boolean> {
    await paymentMethodsApiService.deleteMethod(id);
    await this.fetchSavedMethods();
    return true;
  }

  public generateIdempotencyKey(prefix: string = 'vg_idem'): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 10);
    return `${prefix}_${timestamp}_${random}`;
  }

  public async createTopupIntent(amountINR: number): Promise<PaymentIntent> {
    return walletApiService.createTopupIntent(amountINR);
  }

  public async processPayment(params: {
    intent: PaymentIntent;
    methodType: 'card' | 'upi' | 'wallet' | 'netbanking' | 'saved';
    details: {
      card?: CardDetails;
      upi?: UpiDetails;
      digitalWallet?: DigitalWalletDetails;
      netBanking?: NetBankingDetails;
      savedMethodId?: string;
    };
    simulateFailure?: boolean;
    failureReason?: string;
  }): Promise<PaymentVerificationResult> {
    const { intent, methodType, details, simulateFailure, failureReason } = params;

    const cardLast4 = details.card
      ? details.card.cardNumber.replace(/\D/g, '').slice(-4)
      : undefined;
    const cardBrand = details.card
      ? details.card.brand || detectCardBrand(details.card.cardNumber)
      : undefined;

    if (methodType === 'card' && details.card?.saveCard) {
      await this.addSavedCard(details.card, false).catch(() => {});
    } else if (methodType === 'upi' && details.upi?.subMethod === 'vpa' && details.upi.vpa) {
      await this.addSavedUpi(details.upi.vpa, false).catch(() => {});
    }

    return walletApiService.confirmTopup({
      paymentId: Number(intent.id),
      methodType,
      savedMethodId:
        methodType === 'saved' && details.savedMethodId
          ? Number(details.savedMethodId)
          : null,
      upiVpa: details.upi?.vpa || null,
      cardBrand: cardBrand || null,
      cardLast4: cardLast4 || null,
      bankCode: details.netBanking?.bankCode || null,
      bankName: details.netBanking?.bankName || null,
      walletProvider: details.digitalWallet?.provider || null,
      simulateFailure: !!simulateFailure,
      failureReason: failureReason || null,
    });
  }
}

export const paymentGatewayService = new PaymentGatewayService();
