(function (root) {
  'use strict';

  const DEFAULT_BLOCKED_SITES = [
    'x.com',
    'twitter.com',
    'reddit.com',
    'linkedin.com',
  ];

  const DOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

  function normalizeDomain(rawInput) {
    if (typeof rawInput !== 'string') {
      return null;
    }
    let value = rawInput.trim().toLowerCase();
    if (!value) {
      return null;
    }
    value = value.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
    value = value.split('/')[0].split('?')[0].split('#')[0];
    value = value.split(':')[0];
    value = value.replace(/^www\./i, '').replace(/\.+$/, '');

    if (!DOMAIN_REGEX.test(value)) {
      return null;
    }
    return value;
  }

  function matchBlockedDomain(hostname, blockedSites) {
    if (!hostname || !Array.isArray(blockedSites) || blockedSites.length === 0) {
      return null;
    }
    const cleanHost = hostname.toLowerCase().replace(/^www\./, '');
    for (let i = 0; i < blockedSites.length; i += 1) {
      const site = blockedSites[i];
      if (!site) continue;
      if (cleanHost === site || cleanHost.endsWith(`.${site}`)) {
        return site;
      }
    }
    return null;
  }

  function getBlockedMatchForUrl(urlString, blockedSites) {
    if (typeof urlString !== 'string' || !urlString) {
      return null;
    }
    try {
      const parsed = new URL(urlString);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return null;
      }
      return matchBlockedDomain(parsed.hostname, blockedSites);
    } catch (_err) {
      return null;
    }
  }

  root.FocusDomains = {
    DEFAULT_BLOCKED_SITES,
    normalizeDomain,
    matchBlockedDomain,
    getBlockedMatchForUrl,
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
