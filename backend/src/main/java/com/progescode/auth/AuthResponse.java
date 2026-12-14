package com.progescode.auth;

public record AuthResponse(String token, long expiresIn, String email, String fullName, String role) {
}
