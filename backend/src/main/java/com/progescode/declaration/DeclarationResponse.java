package com.progescode.declaration;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DeclarationResponse(Long id, Long clientId, String clientName, DeclarationType type, String period,
                                  LocalDate dueDate, BigDecimal amount, DeclarationStatus status, String notes,
                                  boolean overdue) {

    public static DeclarationResponse from(TaxDeclaration d, LocalDate today) {
        return new DeclarationResponse(d.getId(), d.getClient().getId(), d.getClient().getCompanyName(), d.getType(),
                d.getPeriod(), d.getDueDate(), d.getAmount(), d.getStatus(), d.getNotes(), d.isOverdue(today));
    }
}
