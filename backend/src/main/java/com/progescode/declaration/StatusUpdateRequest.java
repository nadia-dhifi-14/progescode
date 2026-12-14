package com.progescode.declaration;

import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(@NotNull(message = "Status is required") DeclarationStatus status) {
}
