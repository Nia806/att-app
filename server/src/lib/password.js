import argon2 from 'argon2';

/**
 * Hash a password using Argon2id
 */
export async function hashPassword(password) {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(hash, password) {
  return argon2.verify(hash, password);
}
