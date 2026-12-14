package com.progescode.declaration;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DeclarationRequest(
        @NotNull(message = "Client is required")
        Long clientId,

        @NotNull(message = "Declaration type is required")
        DeclarationType type,

        @NotBlank(message = "Period is required")
        @Pattern(regexp = "^\\d{4}(-(0[1-9]|1[0-2])|-Q[1-4])?$",
                message = "Period must look like 2024, 2024-03 or 2024-Q1")
        String period,

        @NotNull(message = "Due date is required")
        LocalDate dueDate,

        @DecimalMin(value = "0.0", message = "Amount cannot be negative")
        BigDecimal amount,

        DeclarationStatus status,

        @Size(max = 500)
        String notes) {
}
