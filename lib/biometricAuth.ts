 "use client";

const CREDENTIAL_STORAGE_KEY = "campussync_cust_biometric_credential_id";

function toBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(base64url: string): Uint8Array<ArrayBuffer> {
  const padded = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (padded.length % 4)) % 4;
  const normalized = padded + "=".repeat(padLength);
  const binary = atob(normalized);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomChallenge(length = 32): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(length);
  const arr = new Uint8Array(buffer);
  window.crypto.getRandomValues(arr);
  return arr;
}

function encodeUtf8ToBufferSource(value: string): Uint8Array<ArrayBuffer> {
  const encoded = new TextEncoder().encode(value);
  const buffer = new ArrayBuffer(encoded.byteLength);
  const bytes = new Uint8Array(buffer);
  bytes.set(encoded);
  return bytes;
}

export async function isPlatformBiometricAvailable(): Promise<boolean> {
  if (
    typeof window === "undefined" ||
    !window.PublicKeyCredential ||
    typeof navigator.credentials?.create !== "function" ||
    typeof navigator.credentials?.get !== "function"
  ) {
    return false;
  }

  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export function getEnrolledCredentialId(): string | null {
  try {
    return window.localStorage.getItem(CREDENTIAL_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearEnrolledCredential(): void {
  try {
    window.localStorage.removeItem(CREDENTIAL_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function enrollBiometricPasskey(params?: {
  userName?: string;
  displayName?: string;
}): Promise<{ credentialId: string }> {
  const available = await isPlatformBiometricAvailable();
  if (!available) {
    throw new Error(
      "Fingerprint or face unlock is not available or not set up on this device."
    );
  }

  const userName = params?.userName || "wandiminewton1@gmail.com";
  const displayName = params?.displayName || "Newton Wandimi";
  const rpId = window.location.hostname || "localhost";

  const publicKey: PublicKeyCredentialCreationOptions = {
    challenge: randomChallenge(),
    rp: {
      name: "CampusSync CUST Portal",
      id: rpId,
    },
    user: {
      id: encodeUtf8ToBufferSource("cust-student-newton-wandimi"),
      name: userName,
      displayName,
    },
    pubKeyCredParams: [
      { type: "public-key", alg: -7 },
      { type: "public-key", alg: -257 },
    ],
    authenticatorSelection: {
      authenticatorAttachment: "platform",
      userVerification: "required",
      residentKey: "preferred",
    },
    timeout: 60000,
    attestation: "none",
  };

  const credential = (await navigator.credentials.create({
    publicKey,
  })) as PublicKeyCredential | null;

  if (!credential) {
    throw new Error("Biometric enrollment was cancelled.");
  }

  const credentialId = toBase64Url(credential.rawId);
  window.localStorage.setItem(CREDENTIAL_STORAGE_KEY, credentialId);
  return { credentialId };
}

export async function authenticateWithBiometric(): Promise<{
  credentialId: string;
}> {
  const available = await isPlatformBiometricAvailable();
  if (!available) {
    throw new Error(
      "Platform biometric unlock (fingerprint/face) is not supported on this browser or device."
    );
  }

  const savedId = getEnrolledCredentialId();
  const rpId = window.location.hostname || "localhost";

  const publicKey: PublicKeyCredentialRequestOptions = {
    challenge: randomChallenge(),
    rpId,
    userVerification: "required",
    timeout: 60000,
    ...(savedId
      ? {
          allowCredentials: [
            {
              type: "public-key",
              id: fromBase64Url(savedId),
              transports: ["internal"],
            },
          ],
        }
      : {}),
  };

  const assertion = (await navigator.credentials.get({
    publicKey,
  })) as PublicKeyCredential | null;

  if (!assertion) {
    throw new Error("Biometric verification was cancelled.");
  }

  const verifiedId = toBase64Url(assertion.rawId);
  window.localStorage.setItem(CREDENTIAL_STORAGE_KEY, verifiedId);
  return { credentialId: verifiedId };
}