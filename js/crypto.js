/* ==========================================================================
   StrataCrypto — Salted Password Hashing & Token Utilities
   Uses Web Crypto API (PBKDF2-SHA256) with pure-JS SHA-256 fallback so
   opening index.html directly via file:// works across every browser.
   ========================================================================== */
(function (global) {
  'use strict';

  function bytesToHex(bytes) {
    return Array.from(bytes)
      .map(function (b) {
        return b.toString(16).padStart(2, '0');
      })
      .join('');
  }

  function randomHex(byteLength) {
    var length = byteLength || 16;
    var arr = new Uint8Array(length);
    if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
      global.crypto.getRandomValues(arr);
    } else {
      for (var i = 0; i < length; i++) {
        arr[i] = Math.floor(Math.random() * 256);
      }
    }
    return bytesToHex(arr);
  }

  function generateId(prefix) {
    return (prefix ? prefix + '_' : '') + Date.now().toString(36) + '_' + randomHex(6);
  }

  // Pure-JS SHA-256 fallback (for browsers that disable crypto.subtle on file://)
  function sha256Fallback(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    var mathPow = Math.pow;
    var maxWord = mathPow(2, 32);
    var result = '';
    var words = [];
    var asciiBitLength = ascii.length * 8;
    var hash = [];
    var k = [];
    var primeCounter = 0;
    var isComposite = {};

    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (var j = 0; j < ascii.length; j++) {
      var ch = ascii.charCodeAt(j);
      words[j >> 2] |= ch << (((3 - j) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (var wIdx = 0; wIdx < words.length; ) {
      var w = words.slice(wIdx, (wIdx += 16));
      var oldHash = hash.slice(0);
      for (var t = 0; t < 64; t++) {
        var w15 = w[t - 15];
        var w2 = w[t - 2];
        var a = hash[0];
        var e = hash[4];
        var temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[t] +
          (w[t] =
            t < 16
              ? w[t]
              : (w[t - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[t - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        var temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.length = 8;
      }
      for (var h = 0; h < 8; h++) {
        hash[h] = (hash[h] + oldHash[h]) | 0;
      }
    }

    for (var r = 0; r < 8; r++) {
      for (var s = 3; s + 1; s--) {
        var b = (hash[r] >> (s * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function toUtf8Binary(str) {
    return unescape(encodeURIComponent(str));
  }

  async function hashPassword(password, salt) {
    var actualSalt = salt || randomHex(16);

    if (global.crypto && global.crypto.subtle && typeof TextEncoder !== 'undefined') {
      try {
        var enc = new TextEncoder();
        var keyMaterial = await global.crypto.subtle.importKey(
          'raw',
          enc.encode(password),
          { name: 'PBKDF2' },
          false,
          ['deriveBits']
        );
        var bits = await global.crypto.subtle.deriveBits(
          {
            name: 'PBKDF2',
            salt: enc.encode(actualSalt),
            iterations: 100000,
            hash: 'SHA-256',
          },
          keyMaterial,
          256
        );
        return 'pbkdf2$' + actualSalt + '$' + bytesToHex(new Uint8Array(bits));
      } catch (e) {
        // Fall through to deterministic iterated SHA-256 fallback
      }
    }

    var digest = actualSalt + ':' + password;
    for (var i = 0; i < 600; i++) {
      digest = sha256Fallback(toUtf8Binary(digest + ':' + actualSalt));
    }
    return 'sha256$' + actualSalt + '$' + digest;
  }

  function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    var diff = 0;
    for (var i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  async function verifyPassword(password, storedHash) {
    if (!storedHash || typeof storedHash !== 'string') return false;
    var parts = storedHash.split('$');
    if (parts.length !== 3) return false;
    var algo = parts[0];
    var salt = parts[1];

    if (algo === 'pbkdf2' && global.crypto && global.crypto.subtle) {
      var candidate = await hashPassword(password, salt);
      return safeEqual(candidate, storedHash);
    }

    var digest = salt + ':' + password;
    for (var i = 0; i < 600; i++) {
      digest = sha256Fallback(toUtf8Binary(digest + ':' + salt));
    }
    return safeEqual('sha256$' + salt + '$' + digest, storedHash);
  }

  async function sha256Hex(value) {
    if (global.crypto && global.crypto.subtle && typeof TextEncoder !== 'undefined') {
      try {
        var buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
        return bytesToHex(new Uint8Array(buf));
      } catch (e) {
        // fall through
      }
    }
    return sha256Fallback(toUtf8Binary(value));
  }

  global.StrataCrypto = {
    randomHex: randomHex,
    generateId: generateId,
    hashPassword: hashPassword,
    verifyPassword: verifyPassword,
    sha256Hex: sha256Hex,
  };
})(window);
