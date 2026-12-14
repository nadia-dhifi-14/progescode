package com.progescode;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import com.jayway.jsonpath.JsonPath;

class ClientControllerTest extends ApiTestSupport {

    private static final String NEW_CLIENT = """
            {"companyName": "Test Company SARL", "taxId": "9999999z/a/m/000",
             "email": "test@example.com", "phone": "+216 70 123 456", "fiscalRegime": "REAL"}
            """;

    private String createClient(String token) throws Exception {
        String response = mockMvc.perform(post("/api/clients")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(NEW_CLIENT))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.taxId").value("9999999Z/A/M/000"))  // normalized to upper case
                .andReturn().getResponse().getContentAsString();
        return String.valueOf((Integer) JsonPath.read(response, "$.id"));
    }

    @Test
    void accountantCanListAndCreateClients() throws Exception {
        String token = accountantToken();
        createClient(token);
        mockMvc.perform(get("/api/clients").param("search", "test company").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].companyName").value("Test Company SARL"));
    }

    @Test
    void invalidClientReturns400WithFieldErrors() throws Exception {
        mockMvc.perform(post("/api/clients")
                        .header(HttpHeaders.AUTHORIZATION, accountantToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"companyName\": \"\", \"taxId\": \"X1\", \"email\": \"not-an-email\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.companyName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.fiscalRegime").exists());
    }

    @Test
    void duplicateTaxIdReturns409() throws Exception {
        String token = accountantToken();
        createClient(token);
        mockMvc.perform(post("/api/clients")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(NEW_CLIENT))
                .andExpect(status().isConflict());
    }

    @Test
    void onlyAdminCanDeleteClients() throws Exception {
        String id = createClient(accountantToken());

        mockMvc.perform(delete("/api/clients/" + id).header(HttpHeaders.AUTHORIZATION, accountantToken()))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/clients/" + id).header(HttpHeaders.AUTHORIZATION, adminToken()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/clients/" + id).header(HttpHeaders.AUTHORIZATION, adminToken()))
                .andExpect(status().isNotFound());
    }
}
