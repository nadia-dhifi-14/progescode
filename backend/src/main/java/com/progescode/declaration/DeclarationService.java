package com.progescode.declaration;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.function.Predicate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.progescode.client.Client;
import com.progescode.client.ClientRepository;
import com.progescode.common.NotFoundException;

/** Business rules for tax declarations (deadlines, statuses, filters). */
@Service
@Transactional
public class DeclarationService {

    private final TaxDeclarationRepository declarationRepository;
    private final ClientRepository clientRepository;
    private final Clock clock;

    public DeclarationService(TaxDeclarationRepository declarationRepository, ClientRepository clientRepository,
                              Clock clock) {
        this.declarationRepository = declarationRepository;
        this.clientRepository = clientRepository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<DeclarationResponse> search(DeclarationStatus status, Long clientId, boolean overdueOnly) {
        LocalDate today = LocalDate.now(clock);
        Predicate<TaxDeclaration> filter = d -> (status == null || d.getStatus() == status)
                && (clientId == null || d.getClient().getId().equals(clientId))
                && (!overdueOnly || d.isOverdue(today));
        return declarationRepository.findAllWithClient().stream()
                .filter(filter)
                .map(d -> DeclarationResponse.from(d, today))
                .toList();
    }

    @Transactional(readOnly = true)
    public DeclarationResponse findById(Long id) {
        return DeclarationResponse.from(getEntity(id), LocalDate.now(clock));
    }

    public DeclarationResponse create(DeclarationRequest request) {
        TaxDeclaration declaration = new TaxDeclaration(getClient(request.clientId()), request.type(),
                request.period().trim(), request.dueDate(), request.amount(), statusOrDefault(request.status()),
                blankToNull(request.notes()));
        return DeclarationResponse.from(declarationRepository.save(declaration), LocalDate.now(clock));
    }

    public DeclarationResponse update(Long id, DeclarationRequest request) {
        TaxDeclaration declaration = getEntity(id);
        declaration.update(getClient(request.clientId()), request.type(), request.period().trim(),
                request.dueDate(), request.amount(), statusOrDefault(request.status()), blankToNull(request.notes()));
        return DeclarationResponse.from(declaration, LocalDate.now(clock));
    }

    public DeclarationResponse changeStatus(Long id, DeclarationStatus status) {
        TaxDeclaration declaration = getEntity(id);
        declaration.changeStatus(status);
        return DeclarationResponse.from(declaration, LocalDate.now(clock));
    }

    public void delete(Long id) {
        declarationRepository.delete(getEntity(id));
    }

    private TaxDeclaration getEntity(Long id) {
        return declarationRepository.findByIdWithClient(id)
                .orElseThrow(() -> new NotFoundException("Declaration " + id + " not found"));
    }

    private Client getClient(Long clientId) {
        return clientRepository.findById(clientId)
                .orElseThrow(() -> new NotFoundException("Client " + clientId + " not found"));
    }

    private static DeclarationStatus statusOrDefault(DeclarationStatus status) {
        return status == null ? DeclarationStatus.TO_PREPARE : status;
    }

    private static String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
