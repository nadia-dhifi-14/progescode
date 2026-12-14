package com.progescode.client;

import java.time.Instant;

public record ClientResponse(Long id, String companyName, String taxId, String email, String phone,
                             String address, FiscalRegime fiscalRegime, Instant createdAt) {

    public static ClientResponse from(Client client) {
        return new ClientResponse(client.getId(), client.getCompanyName(), client.getTaxId(), client.getEmail(),
                client.getPhone(), client.getAddress(), client.getFiscalRegime(), client.getCreatedAt());
    }
}
