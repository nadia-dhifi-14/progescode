package com.progescode.declaration;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.progescode.client.Client;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** A tax or social filing that the firm must prepare for a client before its due date. */
@Entity
@Table(name = "tax_declarations")
public class TaxDeclaration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DeclarationType type;

    /** Period covered, e.g. "2024-03" (month) or "2024-Q1" (quarter). */
    @Column(nullable = false, length = 20)
    private String period;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(precision = 14, scale = 3)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DeclarationStatus status;

    @Column(length = 500)
    private String notes;

    protected TaxDeclaration() {
    }

    public TaxDeclaration(Client client, DeclarationType type, String period, LocalDate dueDate, BigDecimal amount,
                          DeclarationStatus status, String notes) {
        assign(client, type, period, dueDate, amount, status, notes);
    }

    public void update(Client client, DeclarationType type, String period, LocalDate dueDate,
                       BigDecimal amount, DeclarationStatus status, String notes) {
        assign(client, type, period, dueDate, amount, status, notes);
    }

    private void assign(Client client, DeclarationType type, String period, LocalDate dueDate,
                       BigDecimal amount, DeclarationStatus status, String notes) {
        this.client = client;
        this.type = type;
        this.period = period;
        this.dueDate = dueDate;
        this.amount = amount;
        this.status = status;
        this.notes = notes;
    }

    /** Overdue = still to prepare and the due date has passed. */
    public boolean isOverdue(LocalDate today) {
        return status.isOpen() && dueDate.isBefore(today);
    }

    public void changeStatus(DeclarationStatus status) {
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public Client getClient() {
        return client;
    }

    public DeclarationType getType() {
        return type;
    }

    public String getPeriod() {
        return period;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public DeclarationStatus getStatus() {
        return status;
    }

    public String getNotes() {
        return notes;
    }
}
