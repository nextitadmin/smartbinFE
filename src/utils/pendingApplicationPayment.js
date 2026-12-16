// A smart bin application is paid for before it is created (the create endpoints need the
// payment reference). If the payment goes through but creating the application fails, we keep
// the payment here so the next submit reuses it instead of charging the customer again.

const storageKey = (scope) => `pendingSmartbinPayment:${scope}`;

export const getPendingPayment = (scope) => {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey(scope)));
        return saved?.reference ? saved : null;
    } catch {
        return null;
    }
};

export const savePendingPayment = (scope, payment) =>
    localStorage.setItem(storageKey(scope), JSON.stringify({ ...payment, savedAt: Date.now() }));

export const clearPendingPayment = (scope) => localStorage.removeItem(storageKey(scope));

// Card (Pay4ItButton) passes { reference }, wallet handlers pass the reference string;
// accept either shape so a successful payment is never dropped for a missing reference.
export const extractPaymentReference = (response) => {
    const r = response?.reference;
    if (r && typeof r === 'object') return r.reference || r.data?.reference || '';
    return r || response?.data?.reference || '';
};

export const isMongoId = (v) => /^[a-f\d]{24}$/i.test(String(v || '').trim());

// GET /facilities has come back in several shapes (see MyFacilities.jsx); read any of them.
export const extractFacilities = (resData) => {
    const d = resData?.data;
    if (Array.isArray(d?.facilities)) return d.facilities;
    if (Array.isArray(d?.items)) return d.items;
    if (Array.isArray(d)) return d;
    if (Array.isArray(resData?.facilities)) return resData.facilities;
    if (Array.isArray(resData)) return resData;
    return [];
};

export const facilityIdOf = (f) => String(f?._id || f?.id || f?.facilityId || '').trim();
