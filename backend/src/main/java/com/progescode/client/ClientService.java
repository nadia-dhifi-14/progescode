package com.progescode.client;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.progescode.common.ConflictException;
import com.progescode.common.NotFoundException;

/** Business rules for client companies. */
@Service
@Transactional
public class ClientService {

    private final ClientRepository clientRepository;

    public ClientService(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> findAll(String search) {
        List<Client> clients = (search == null || search.isBlank())
                ? clientRepository.findAllByOrderByCompanyNameAsc()
                : clientRepository.findByCompanyNameContainingIgnoreCaseOrTaxIdContainingIgnoreCaseOrderByCompanyNameAsc(
                        search.trim(), search.trim());
        return clients.stream().map(ClientResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ClientResponse findById(Long id) {
        return ClientResponse.from(getEntity(id));
    }

    public ClientResponse create(ClientRequest request) {
        String taxId = normalizeTaxId(request.taxId());
        if (clientRepository.existsByTaxIdIgnoreCase(taxId)) {
            throw new ConflictException("A client with tax ID " + taxId + " already exists");
        }
        Client client = new Client(request.companyName().trim(), taxId, blankToNull(request.email()),
                blankToNull(request.phone()), blankToNull(request.address()), request.fiscalRegime());
        return ClientResponse.from(clientRepository.save(client));
    }

    public ClientResponse update(Long id, ClientRequest request) {
        Client client = getEntity(id);
        String taxId = normalizeTaxId(request.taxId());
        if (clientRepository.existsByTaxIdIgnoreCaseAndIdNot(taxId, id)) {
            throw new ConflictException("A client with tax ID " + taxId + " already exists");
        }
        client.update(request.companyName().trim(), taxId, blankToNull(request.email()),
                blankToNull(request.phone()), blankToNull(request.address()), request.fiscalRegime());
        return ClientResponse.from(client);
    }

    public void delete(Long id) {
        clientRepository.delete(getEntity(id));
    }

    Client getEntity(Long id) {
        return clientRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Client " + id + " not found"));
    }

    private static String normalizeTaxId(String taxId) {
        return taxId.trim().toUpperCase();
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
