package com.progescode.declaration;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaxDeclarationRepository extends JpaRepository<TaxDeclaration, Long> {

    /** Loads declarations with their client in a single query (avoids the N+1 problem). */
    @Query("select d from TaxDeclaration d join fetch d.client order by d.dueDate asc, d.id asc")
    List<TaxDeclaration> findAllWithClient();

    @Query("select d from TaxDeclaration d join fetch d.client where d.id = :id")
    Optional<TaxDeclaration> findByIdWithClient(@Param("id") Long id);
}
