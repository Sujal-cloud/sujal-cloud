const retryableStatus = status => status === 408 || status === 429 || status >= 500;
const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

export async function getJson(url, options = {}, { attempts = 3, retryDelayMs = 1000 } = {}) {
  let lastError;

  for (let attempt = 0; attempt < attempts; attempt++) {
    let response;
    try {
      response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) throw error;
      await wait(retryDelayMs * 2 ** attempt);
      continue;
    }

    if (!response.ok) {
      lastError = Error('HTTP ' + response.status);
      if (!retryableStatus(response.status) || attempt === attempts - 1) throw lastError;
      await wait(retryDelayMs * 2 ** attempt);
      continue;
    }

    return response.json();
  }

  throw lastError;
}
