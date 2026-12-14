package com.progescode.dashboard;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.progescode.client.ClientRepository;
import com.progescode.declaration.DeclarationResponse;
import com.progescode.declaration.TaxDeclaration;
import com.progescode.declaration.TaxDeclarationRepository;

/** Key indicators shown on the home page: workload and upcoming deadlines. */
@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final int UPCOMING_LIMIT = 5;

    private final ClientRepository clientRepository;
    private final TaxDeclarationRepository declarationRepository;
    private final Clock clock;

    public DashboardService(ClientRepository clientRepository, TaxDeclarationRepository declarationRepository,
                            Clock clock) {
        this.clientRepository = clientRepository;
        this.declarationRepository = declarationRepository;
        this.clock = clock;
    }

    public DashboardResponse summary() {
        LocalDate today = LocalDate.now(clock);
        LocalDate inOneWeek = today.plusDays(7);
        List<TaxDeclaration> open = declarationRepository.findAllWithClient().stream()
                .filter(d -> d.getStatus().isOpen())
                .toList();

        long overdue = open.stream().filter(d -> d.isOverdue(today)).count();
        long dueThisWeek = open.stream()
                .filter(d -> !d.getDueDate().isBefore(today) && !d.getDueDate().isAfter(inOneWeek))
                .count();
        List<DeclarationResponse> upcoming = open.stream()  // already sorted by due date
                .limit(UPCOMING_LIMIT)
                .map(d -> DeclarationResponse.from(d, today))
                .toList();

        return new DashboardResponse(clientRepository.count(), open.size(), overdue, dueThisWeek, upcoming);
    }
}
