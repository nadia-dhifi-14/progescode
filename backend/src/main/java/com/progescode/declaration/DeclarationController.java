package com.progescode.declaration;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/declarations")
public class DeclarationController {

    private final DeclarationService declarationService;

    public DeclarationController(DeclarationService declarationService) {
        this.declarationService = declarationService;
    }

    @GetMapping
    public List<DeclarationResponse> list(@RequestParam(required = false) DeclarationStatus status,
                                          @RequestParam(required = false) Long clientId,
                                          @RequestParam(defaultValue = "false") boolean overdue) {
        return declarationService.search(status, clientId, overdue);
    }

    @GetMapping("/{id}")
    public DeclarationResponse get(@PathVariable Long id) {
        return declarationService.findById(id);
    }

    @PostMapping
    public ResponseEntity<DeclarationResponse> create(@Valid @RequestBody DeclarationRequest request) {
        DeclarationResponse created = declarationService.create(request);
        return ResponseEntity.created(URI.create("/api/declarations/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public DeclarationResponse update(@PathVariable Long id, @Valid @RequestBody DeclarationRequest request) {
        return declarationService.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public DeclarationResponse changeStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return declarationService.changeStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        declarationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
