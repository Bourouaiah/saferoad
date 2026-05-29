import crypto from "node:crypto";

// MVP: use scrypt from Node. Can be swapped for argon2/bcrypt later.
const KEYLEN = 64;

export async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  const derivedKey = await scryptAsync(password, salt, KEYLEN);
  return `scrypt:${salt.toString("base64")}:${derivedKey.toString("base64")}`;
}

export async function verifyPassword(password: string, passwordHash: string) {
  const [scheme, saltB64, hashB64] = passwordHash.split(":");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const salt = Buffer.from(saltB64, "base64");
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scryptAsync(password, salt, expected.length);
  return crypto.timingSafeEqual(expected, actual);
}

function scryptAsync(password: string, salt: Buffer, keylen: number) {
  return new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, keylen, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(derivedKey as Buffer);
    });
  });
}

