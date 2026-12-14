package com.progescode.declaration;

/** Main recurring tax and social filings handled by a Tunisian accounting firm. */
public enum DeclarationType {
    VAT,              // TVA — monthly declaration
    CORPORATE_TAX,    // Impôt sur les sociétés (IS)
    INCOME_TAX,       // Impôt sur le revenu (IRPP)
    SOCIAL_SECURITY,  // CNSS — quarterly declaration
    ADVANCE_PAYMENT   // Acompte provisionnel
}
