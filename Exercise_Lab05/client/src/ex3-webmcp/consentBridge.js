// Ex 3.2: cầu nối giữa client.requestUserInteraction (trong shim) và hộp thoại React.
// ConsentDialog đăng ký handler khi mount. Không có UI xác nhận thì mặc định TỪ CHỐI.
let handler = null;

/** @param {((request: { tool: string, args: object, reason?: string }) => Promise<true>) | null} fn */
export function setConsentHandler(fn) {
  handler = fn;
}

export function requestConsent(request) {
  if (!handler) return Promise.reject(new Error('No consent UI available'));
  return handler(request);
}
