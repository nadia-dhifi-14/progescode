package com.progescode.client;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import com.progescode.declaration.TaxDeclaration;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/** A company whose accounting and tax filings are handled by the firm. */
@Entity
@Table(name = "clients")
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String companyName;

    /** Tunisian tax identification number (matricule fiscal). */
    @Column(nullable = false, unique = true, length = 30)
    private String taxId;

    @Column(length = 120)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 255)
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private FiscalRegime fiscalRegime;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "client", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<TaxDeclaration> declarations = new ArrayList<>();

    protected Client() {
    }

    public Client(String companyName, String taxId, String email, String phone, String address,
                  FiscalRegime fiscalRegime) {
        assign(companyName, taxId, email, phone, address, fiscalRegime);
    }

    public void update(String companyName, String taxId, String email, String phone, String address,
                       FiscalRegime fiscalRegime) {
        assign(companyName, taxId, email, phone, address, fiscalRegime);
    }

    private void assign(String companyName, String taxId, String email, String phone, String address,
                       FiscalRegime fiscalRegime) {
        this.companyName = companyName;
        this.taxId = taxId;
        this.email = email;
        this.phone = phone;
        this.address = address;
        this.fiscalRegime = fiscalRegime;
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public String getCompanyName() {
        return companyName;
    }

    public String getTaxId() {
        return taxId;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getAddress() {
        return address;
    }

    public FiscalRegime getFiscalRegime() {
        return fiscalRegime;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public List<TaxDeclaration> getDeclarations() {
        return declarations;
    }
}
