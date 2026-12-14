package com.progescode.declaration;

public enum DeclarationStatus {
    TO_PREPARE,
    FILED,
    PAID;

    /** A filing is "open" until it has been filed with the tax administration. */
    public boolean isOpen() {
        return this == TO_PREPARE;
    }
}
