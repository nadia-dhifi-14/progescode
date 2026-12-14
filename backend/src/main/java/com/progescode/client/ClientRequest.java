package com.progescode.client;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ClientRequest(
        @NotBlank(message = "Company name is required")
        @Size(max = 150)
        String companyName,

        @NotBlank(message = "Tax ID is required")
        @Size(max = 30)
        String taxId,

        @Email(message = "Invalid e-mail address")
        @Size(max = 120)
        String email,

        @Pattern(regexp = "^[+0-9 ]{0,30}$", message = "Phone may contain digits, spaces and +")
        String phone,

        @Size(max = 255)
        String address,

        @NotNull(message = "Fiscal regime is required")
        FiscalRegime fiscalRegime) {
}
