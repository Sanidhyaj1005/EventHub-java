package com.eventhub.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * Password hashing and verification utility using SHA-256 and constant-time comparison.
 */
public final class PasswordUtil {
    private PasswordUtil() {
        // Utility class
    }

    /**
     * Computes a lowercase 64-character SHA-256 hex digest for the given plaintext password.
     *
     * @param plainPassword plaintext password (must not be null or empty)
     * @return SHA-256 hex string
     */
    public static String hashPassword(String plainPassword) {
        if (plainPassword == null || plainPassword.isEmpty()) {
            throw new IllegalArgumentException("Password must not be null or empty.");
        }
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encodedHash = digest.digest(plainPassword.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder(encodedHash.length * 2);
            for (byte b : encodedHash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm unavailable in JVM", e);
        }
    }

    /**
     * Verifies a plaintext password against a stored SHA-256 hash using constant-time byte comparison.
     *
     * @param plainPassword candidate plaintext password
     * @param storedHash    expected 64-character hex digest
     * @return true if the hashes match, false otherwise
     */
    public static boolean verifyPassword(String plainPassword, String storedHash) {
        if (plainPassword == null || plainPassword.isEmpty() || storedHash == null || storedHash.isBlank()) {
            return false;
        }
        String computedHash = hashPassword(plainPassword);
        return MessageDigest.isEqual(
                computedHash.getBytes(StandardCharsets.UTF_8),
                storedHash.trim().toLowerCase().getBytes(StandardCharsets.UTF_8)
        );
    }
}
