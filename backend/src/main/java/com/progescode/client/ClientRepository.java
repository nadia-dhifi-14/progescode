package com.progescode.client;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, Long> {

    boolean existsByTaxIdIgnoreCase(String taxId);

    boolean existsByTaxIdIgnoreCaseAndIdNot(String taxId, Long id);

    List<Client> findByCompanyNameContainingIgnoreCaseOrTaxIdContainingIgnoreCaseOrderByCompanyNameAsc(
            String companyName, String taxId);

    List<Client> findAllByOrderByCompanyNameAsc();
}
