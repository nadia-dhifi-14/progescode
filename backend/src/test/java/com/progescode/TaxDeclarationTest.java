package com.progescode;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;

import com.progescode.client.Client;
import com.progescode.client.FiscalRegime;
import com.progescode.declaration.DeclarationStatus;
import com.progescode.declaration.DeclarationType;
import com.progescode.declaration.TaxDeclaration;

/** Plain unit tests of the overdue rule (no Spring context needed). */
class TaxDeclarationTest {

    private static final LocalDate TODAY = LocalDate.of(2024, 4, 15);
    private static final Client CLIENT = new Client("Unit Test Co", "1/A/M/000", null, null, null, FiscalRegime.REAL);

    private static TaxDeclaration declaration(LocalDate dueDate, DeclarationStatus status) {
        return new TaxDeclaration(CLIENT, DeclarationType.VAT, "2024-03", dueDate, null, status, null);
    }

    @Test
    void openDeclarationPastDueDateIsOverdue() {
        assertThat(declaration(TODAY.minusDays(1), DeclarationStatus.TO_PREPARE).isOverdue(TODAY)).isTrue();
    }

    @Test
    void declarationDueTodayIsNotOverdueYet() {
        assertThat(declaration(TODAY, DeclarationStatus.TO_PREPARE).isOverdue(TODAY)).isFalse();
    }

    @Test
    void filedOrPaidDeclarationIsNeverOverdue() {
        assertThat(declaration(TODAY.minusDays(10), DeclarationStatus.FILED).isOverdue(TODAY)).isFalse();
        assertThat(declaration(TODAY.minusDays(10), DeclarationStatus.PAID).isOverdue(TODAY)).isFalse();
    }
}
