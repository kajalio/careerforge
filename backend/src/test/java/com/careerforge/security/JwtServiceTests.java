package com.careerforge.security;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTests {
    private final JwtService jwt = new JwtService(
            "careerforge-test-secret-at-least-32-characters-long",
            60_000);

    @Test
    void createsValidSignedToken() {
        String token = jwt.generateToken("demo@careerforge.app");
        assertTrue(jwt.isValid(token));
        assertEquals("demo@careerforge.app", jwt.extractEmail(token));
    }

    @Test
    void rejectsTamperedToken() {
        String token = jwt.generateToken("demo@careerforge.app");
        assertFalse(jwt.isValid(token + "tampered"));
    }
}
