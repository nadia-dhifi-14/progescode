package com.progescode.config;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.progescode.client.Client;
import com.progescode.client.ClientRepository;
import com.progescode.client.FiscalRegime;
import com.progescode.declaration.DeclarationStatus;
import com.progescode.declaration.DeclarationType;
import com.progescode.declaration.TaxDeclaration;
import com.progescode.declaration.TaxDeclarationRepository;
import com.progescode.user.Role;
import com.progescode.user.User;
import com.progescode.user.UserRepository;

/**
 * Creates two demo accounts and fictitious sample data on first start-up (empty database only).
 * Disable with SEED_DEMO_DATA=false.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final TaxDeclarationRepository declarationRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;
    private final boolean enabled;

    public DataSeeder(UserRepository userRepository, ClientRepository clientRepository,
                      TaxDeclarationRepository declarationRepository, PasswordEncoder passwordEncoder, Clock clock,
                      @Value("${app.seed-demo-data}") boolean enabled) {
        this.userRepository = userRepository;
        this.clientRepository = clientRepository;
        this.declarationRepository = declarationRepository;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
        this.enabled = enabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled || userRepository.count() > 0) {
            return;
        }
        userRepository.save(new User("admin@progescode.tn", "Admin Demo",
                passwordEncoder.encode("Admin123!"), Role.ADMIN));
        userRepository.save(new User("comptable@progescode.tn", "Comptable Demo",
                passwordEncoder.encode("Comptable123!"), Role.ACCOUNTANT));

        // Fictitious companies, for demonstration only.
        Client alpha = clientRepository.save(new Client("Alpha Demo SARL", "0000001A/A/M/000",
                "contact@alpha-demo.tn", "+216 70 000 001", "Sfax", FiscalRegime.REAL));
        Client beta = clientRepository.save(new Client("Beta Demo SUARL", "0000002B/A/M/000",
                "contact@beta-demo.tn", "+216 70 000 002", "Tunis", FiscalRegime.REAL));
        Client gamma = clientRepository.save(new Client("Gamma Demo (artisan)", "0000003C/P/N/000",
                null, "+216 70 000 003", "Sousse", FiscalRegime.FLAT_RATE));

        LocalDate today = LocalDate.now(clock);
        String lastMonth = YearMonth.from(today).minusMonths(1).toString();
        String twoMonthsAgo = YearMonth.from(today).minusMonths(2).toString();

        declarationRepository.save(new TaxDeclaration(alpha, DeclarationType.VAT, lastMonth,
                today.plusDays(3), new BigDecimal("1250.500"), DeclarationStatus.TO_PREPARE, null));
        declarationRepository.save(new TaxDeclaration(beta, DeclarationType.VAT, lastMonth,
                today.plusDays(3), null, DeclarationStatus.TO_PREPARE, "Waiting for purchase invoices"));
        declarationRepository.save(new TaxDeclaration(gamma, DeclarationType.ADVANCE_PAYMENT, lastMonth,
                today.minusDays(2), new BigDecimal("300.000"), DeclarationStatus.TO_PREPARE, null));
        declarationRepository.save(new TaxDeclaration(alpha, DeclarationType.SOCIAL_SECURITY,
                today.getYear() + "-Q" + ((today.getMonthValue() - 1) / 3 + 1),
                today.plusDays(20), new BigDecimal("4100.000"), DeclarationStatus.TO_PREPARE, null));
        declarationRepository.save(new TaxDeclaration(alpha, DeclarationType.VAT, twoMonthsAgo,
                today.minusDays(27), new BigDecimal("980.000"), DeclarationStatus.PAID, null));
        declarationRepository.save(new TaxDeclaration(beta, DeclarationType.VAT, twoMonthsAgo,
                today.minusDays(27), new BigDecimal("640.250"), DeclarationStatus.FILED, null));

        log.info("Demo data created. Log in with admin@progescode.tn / Admin123! or comptable@progescode.tn / Comptable123!");
    }
}
