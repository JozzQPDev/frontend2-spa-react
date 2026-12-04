const BASE_URL = (import.meta.env.VITE_API_URL || 'https://backend-spa-v1.onrender.com/api').replace(/\/+$/, '');
const DEFAULT_TIMEOUT = 30000;

function extractErrorMessage(response, text) {
  if (!text) return `El servidor respondió con el estado ${response.status}.`;

  try {
    const parsed = JSON.parse(text);
    if (typeof parsed === 'string') return parsed;
    return parsed.error || parsed.message || `El servidor respondió con el estado ${response.status}.`;
  } catch {
    return text.length > 180 ? `${text.slice(0, 180)}...` : text;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const { body, headers, signal, timeout = DEFAULT_TIMEOUT, ...rest } = options;
  const path = String(endpoint).replace(/^\/+/, '');
  const url = `${BASE_URL}/${path}`;

  const controller = new AbortController();
  const forwardAbort = () => controller.abort(signal.reason);
  let timedOut = false;
  let timer;

  if (signal?.aborted) {
    controller.abort(signal.reason);
  } else if (signal) {
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  if (timeout > 0) {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeout);
  }

  const config = {
    ...rest,
    signal: controller.signal,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
  };

  if (body !== undefined) {
    config.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  try {
    let response;

    try {
      response = await fetch(url, config);
    } catch (error) {
      if (signal?.aborted) throw error;

      if (timedOut) {
        throw new Error(
          'El servidor tardó demasiado en responder. Puede estar despertando tras un arranque en frío; inténtalo nuevamente.',
          { cause: error },
        );
      }

      throw new Error('No se pudo conectar con el servidor. Revisa tu conexión e inténtalo nuevamente.', { cause: error });
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(extractErrorMessage(response, text));
    }

    if (response.status === 204) return null;

    const text = await response.text();

    if (!text) return null;

    try {
      return JSON.parse(text);
    } catch {
      throw new Error('El servidor devolvió una respuesta que no es JSON válido.');
    }
  } finally {
    if (timer) clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', forwardAbort);
  }
}

export default apiRequest;
