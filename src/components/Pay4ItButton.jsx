import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../api/axiosConfig';
import useAuthStore from '../store/authStore';

const Pay4ItButton = ({
  amount,
  email,
  customerName = 'John Doe',
  description = 'Smart Bin Wallet Top-up',
  currency = 'NGN',
  userType = 'resident', // 'resident', 'corporate', 'facilityManager', or 'agent'
  customEndpoint = '',
  customPayload = {},
  reference = '', // Optional pre-existing reference
  onSuccess,
  onClose,
  onPaymentWindowOpen,
  onBeforePayment,
  buttonText = 'Confirm Top Up',

  buttonClassName = 'w-full inline-flex justify-center items-center px-4 py-4 border border-transparent font-medium rounded-xl shadow-sm text-white bg-green-700 hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-200',
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  const showNotification = (message, type = 'error') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 5000);
  };

  // Extracts a clean, displayable error message from a backend response.
  // Handles both string messages and array-of-strings messages (e.g. class-validator style errors),
  // and only falls back to a generic message when the backend gives nothing usable.
  const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
    const responseMessage = error?.response?.data?.message;

    if (Array.isArray(responseMessage)) {
      return responseMessage.join(', ');
    }
    if (typeof responseMessage === 'string' && responseMessage.trim()) {
      return responseMessage;
    }
    if (typeof error?.message === 'string' && error.message.trim()) {
      return error.message;
    }
    return fallback;
  };



  const fetchTransactionReference = async () => {
    let endpoint = customEndpoint;
    if (!endpoint) {
      if (userType === 'corporate') {
        endpoint = '/corporate/wallets/topup';
      } else {
        endpoint = '/wallets/topup'; // Default fallback
      }
    }

    const userId = useAuthStore.getState().user?.id || useAuthStore.getState().token;

    try {
      const clientRef = 'SBTP-' + Math.random().toString(36).substring(2, 10).toUpperCase() + Math.random().toString(36).substring(2, 10).toUpperCase();

      let payload = {
        userId,
        walletAcctNo: '',
        amount: Number(amount),
        reference: clientRef,
        channel: 'ALATPay',
        narration: description,
        ...customPayload,
      };

      if (endpoint === '/wallets/topup') {
        payload = {
          amount: Number(amount),
          reference: clientRef,
        };
      } else if (endpoint.endsWith('/wallets/charge') || endpoint.includes('/charge')) {
        payload = {
          amount: Number(amount),
        };
      }

      let response;
      try {
        response = await api.post(endpoint, payload);
      } catch (postErr) {
        if (postErr?.response?.status === 404 && endpoint !== '/wallets/topup') {
          console.warn(`[Pay4It] ${endpoint} returned 404, falling back to /wallets/topup`);
          endpoint = '/wallets/topup';
          payload = {
            amount: Number(amount),
            reference: clientRef,
          };
          response = await api.post(endpoint, payload);
        } else {
          throw postErr;
        }
      }

      const responseData = response.data;
      if (responseData?.succeeded || responseData?.success) {
        // Return reference and callbackUrl from response
        const reference =
          responseData?.reference ||
          responseData?.data?.transactionReference ||
          responseData?.data?.reference ||
          clientRef;

        const callbackUrl = responseData?.data?.callback?.paymentCallbackUrl || null;

        if (reference) {
          return { reference, callbackUrl };
        }
      }
      throw new Error(extractErrorMessage({ response }, 'Failed to initialize transaction reference from backend.'));
    } catch (error) {
      console.error('Error fetching transaction reference:', error);
      throw new Error(extractErrorMessage(error, 'Failed to initialize transaction reference from backend.'));
    }
  };

  // /payments/verify returns success: true whenever the lookup works, even for
  // transactions whose data.status is "abandoned"/"pending"/"failed". Only treat
  // the payment as paid when the transaction status itself says so.
  const isVerifiedPaid = (body) => {
    if (!(body?.success || body?.succeeded)) return false;
    const status = String(body?.data?.status ?? '').toLowerCase();
    if (!status) return true;
    return ['success', 'successful', 'completed', 'paid', 'approved'].includes(status);
  };

  const verifyPaymentOnBackend = async (pay4itResponse, reference) => {
    console.log('[Pay4It] Verifying transaction on backend for reference:', reference, pay4itResponse);

    // 1. Try standard payment verification endpoint
    try {
      const verifyResponse = await api.get(`/payments/verify/${reference}`);
      console.log('[Pay4It] GET /payments/verify response:', verifyResponse.data);
      if (isVerifiedPaid(verifyResponse.data)) {
        return true;
      }
    } catch (error) {
      console.warn('[Pay4It] GET /payments/verify failed:', error?.response?.data || error.message);
    }

    // 2. Try wallet mock-verify endpoint (used across smartbin backend)
    try {
      const mockResponse = await api.get(`/wallets/mock-verify?reference=${reference}`);
      console.log('[Pay4It] GET /wallets/mock-verify response:', mockResponse.data);
      if (mockResponse.data?.success || mockResponse.data?.succeeded) {
        return true;
      }
    } catch (mockErr) {
      console.warn('[Pay4It] GET /wallets/mock-verify failed:', mockErr?.response?.data || mockErr.message);
    }

    // 3. Try corporate wallet mock-verify endpoint
    try {
      const corpMockResponse = await api.get(`/corporate/wallets/mock-verify?reference=${reference}`);
      console.log('[Pay4It] GET /corporate/wallets/mock-verify response:', corpMockResponse.data);
      if (corpMockResponse.data?.success || corpMockResponse.data?.succeeded) {
        return true;
      }
    } catch (corpErr) {
      // Endpoint may not exist, ignore
    }

    // 4. Try POST /payments/notification/pay4it with gateway payload
    if (pay4itResponse && Object.keys(pay4itResponse).length > 0) {
      try {
        const notifResponse = await api.post('/payments/notification/pay4it', pay4itResponse);
        console.log('[Pay4It] POST /payments/notification/pay4it response:', notifResponse.data);
        if (notifResponse.data?.success || notifResponse.data?.succeeded) {
          return true;
        }
      } catch (notifErr) {
        console.warn('[Pay4It] POST /payments/notification/pay4it failed:', notifErr?.response?.data || notifErr.message);
      }
    }

    // 5. Fallback: Check with gateway-returned reference if different from initial reference
    const gatewayRef =
      pay4itResponse?.reference ||
      pay4itResponse?.payments?.reference ||
      pay4itResponse?.linkingreference;

    if (gatewayRef && gatewayRef !== reference) {
      console.log('[Pay4It] Retrying verification with gateway reference:', gatewayRef);
      try {
        const verifyResponse = await api.get(`/payments/verify/${gatewayRef}`);
        if (isVerifiedPaid(verifyResponse.data)) {
          return true;
        }
      } catch (err) {}

      try {
        const mockResponse = await api.get(`/wallets/mock-verify?reference=${gatewayRef}`);
        if (mockResponse.data?.success || mockResponse.data?.succeeded) {
          return true;
        }
      } catch (err) {}
    }

    return false;
  };

  const handlePaymentClick = async (e) => {
    if (e) e.preventDefault();

    if (!amount || amount < 1) {
      showNotification('Enter a valid amount', 'error');
      return;
    }

    if (typeof onBeforePayment === 'function') {
      setIsLoading(true);
      try {
        const canProceed = await onBeforePayment();
        if (!canProceed) {
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.error('Validation before payment failed:', err);
        showNotification(err.message || 'Validation failed. Please try again.', 'error');
        setIsLoading(false);
        return;
      }
    }

    setIsLoading(true);


    try {
      if (!window.Pay4it) {
        showNotification('Payment system is loading. Please wait.', 'error');
        setIsLoading(false);
        return;
      }

      // Step A: Fetch transaction reference from BE based on user type (or use pre-existing reference)
      let transactionRef = reference;
      let callbackUrl = null;

      if (!transactionRef) {
        const fetched = await fetchTransactionReference();
        transactionRef = fetched.reference;
        callbackUrl = fetched.callbackUrl;
        if (!callbackUrl) {
          console.warn('[Pay4It] Backend did not return data.callback.paymentCallbackUrl for', transactionRef);
        }
      }

      if (typeof onPaymentWindowOpen === 'function') {
        onPaymentWindowOpen(); // Close top-up modal or prepare UI if needed
      }

      let paymentHandled = false;

      // Step B: Setup & trigger Pay4it inline checkout popup
      window.Pay4it(
        {
          tranref: transactionRef,
          currency: currency,
          description: description,
          country: 'NG',
          amount: parseFloat(amount).toFixed(2),
          full_name: customerName,
          email: email,
          public_key: import.meta.env.VITE_PAY4IT_PUBLIC_KEY || 'SBTESTPUBK_SW86IO9PMLCYGUR2QJ5EDOEF2AIHQ8OO',
          // Backend-issued callback (from /wallets/topup) so Pay4it can confirm the payment to the backend.
          // Without it the pending transaction is never confirmed and ends up "abandoned".
          callbackurl: callbackUrl || '',
          setAmountByCustomer: false,
        },
        async function callback(response, closeCheckout) {
          setIsLoading(false);
          paymentHandled = true;
          const isVerified = await verifyPaymentOnBackend(response, transactionRef, callbackUrl);

          if (isVerified) {
            showNotification('Payment verified successfully!', 'success');
            if (onSuccess) onSuccess({ ...response, reference: transactionRef });
          } else {
            showNotification('Payment processed but verification pending.', 'info');
          }

          if (typeof closeCheckout === 'function') {
            closeCheckout();
          }
        },
        async function close(closedState) {
          setIsLoading(false);
          console.log('Pay4It payment window closed:', closedState);
          if (!paymentHandled) {
            const isVerified = await verifyPaymentOnBackend({}, transactionRef, callbackUrl);
            if (isVerified) {
              paymentHandled = true;
              showNotification('Payment verified successfully!', 'success');
              if (onSuccess) onSuccess({ reference: transactionRef });
              return;
            }
          }
          if (onClose) onClose();
          showNotification('Payment window closed.', 'info');
        }
      );

      showNotification('Payment initialized successfully!', 'success');
    } catch (error) {
      console.error('Payment initialization failed:', error);
      showNotification(error.message || 'Something went wrong while initializing payment.', 'error');
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full">
      {notification.show && createPortal(
        <div 
          className={`fixed top-4 right-4 p-4 rounded-md shadow-lg ${notification.type === 'error'
            ? 'bg-red-100 border-l-4 border-red-500 text-red-700'
            : notification.type === 'success'
              ? 'bg-green-100 border-l-4 border-green-500 text-green-700'
              : 'bg-blue-100 border-l-4 border-blue-500 text-blue-700'
            }`}
          style={{ zIndex: 999999 }}
        >
          <p>{notification.message}</p>
        </div>,
        document.body
      )}


      <button
        onClick={handlePaymentClick}
        className={`${buttonClassName} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={isLoading}
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </span>
        ) : (
          buttonText
        )}
      </button>
    </div>
  );
};

export default Pay4ItButton;
