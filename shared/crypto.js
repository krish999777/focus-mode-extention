(function (root) {
  'use strict';

  function toHex(buffer) {
    const bytes = new Uint8Array(buffer);
    let hex = '';
    for (let i = 0; i < bytes.length; i += 1) {
      hex += bytes[i].toString(16).padStart(2, '0');
    }
    return hex;
  }

  function generateSalt(byteLength = 16) {
    const bytes = new Uint8Array(byteLength);
    crypto.getRandomValues(bytes);
    return toHex(bytes.buffer);
  }

  async function hashMasterKey(key, salt) {
    const encoder = new TextEncoder();
    const payload = encoder.encode(`${salt}:${key}`);
    const digest = await crypto.subtle.digest('SHA-256', payload);
    return toHex(digest);
  }

  function constantTimeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
      return false;
    }
    let diff = 0;
    for (let i = 0; i < a.length; i += 1) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  async function verifyMasterKey(inputKey, storedHash, storedSalt) {
    if (!inputKey || !storedHash || !storedSalt) {
      return false;
    }
    const computed = await hashMasterKey(inputKey, storedSalt);
    return constantTimeEqual(computed, storedHash);
  }

  root.FocusCrypto = {
    generateSalt,
    hashMasterKey,
    verifyMasterKey,
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
