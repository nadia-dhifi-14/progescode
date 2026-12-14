package com.progescode;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import com.jayway.jsonpath.JsonPath;

class DeclarationControllerTest extends ApiTestSupport {

    private String firstClientId(String token) throws Exception {
        String clients = mockMvc.perform(get("/api/clients").header(HttpHeaders.AUTHORIZATION, token))
                .andReturn().getResponse().getContentAsString();
        return String.valueOf((Integer) JsonPath.read(clients, "$[0].id"));
    }

    @Test
    void createdDeclarationPastDueIsOverdueUntilFiled() throws Exception {
        String token = accountantToken();
        String body = """
                {"clientId": %s, "type": "VAT", "period": "2024-03", "dueDate": "%s", "amount": 150.5}
                """.formatted(firstClientId(token), LocalDate.now().minusDays(1));

        String created = mockMvc.perform(post("/api/declarations")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("TO_PREPARE"))
                .andExpect(jsonPath("$.overdue").value(true))
                .andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(created, "$.id");

        mockMvc.perform(patch("/api/declarations/" + id + "/status")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"FILED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FILED"))
                .andExpect(jsonPath("$.overdue").value(false));
    }

    @Test
    void invalidPeriodIsRejected() throws Exception {
        String token = accountantToken();
        String body = """
                {"clientId": %s, "type": "VAT", "period": "March", "dueDate": "2024-04-28"}
                """.formatted(firstClientId(token));
        mockMvc.perform(post("/api/declarations")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.period").exists());
    }

    @Test
    void unknownClientReturns404() throws Exception {
        String body = """
                {"clientId": 999999, "type": "VAT", "period": "2024-03", "dueDate": "2024-04-28"}
                """;
        mockMvc.perform(post("/api/declarations")
                        .header(HttpHeaders.AUTHORIZATION, accountantToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isNotFound());
    }

    @Test
    void dashboardSummarizesDemoData() throws Exception {
        mockMvc.perform(get("/api/dashboard").header(HttpHeaders.AUTHORIZATION, accountantToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clientCount").value(3))
                .andExpect(jsonPath("$.toPrepareCount").value(4))
                .andExpect(jsonPath("$.overdueCount").value(1))
                .andExpect(jsonPath("$.dueThisWeekCount").value(2))
                .andExpect(jsonPath("$.upcoming.length()").value(4));
    }

    @Test
    void overdueFilterReturnsOnlyLateDeclarations() throws Exception {
        mockMvc.perform(get("/api/declarations").param("overdue", "true")
                        .header(HttpHeaders.AUTHORIZATION, accountantToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].type").value("ADVANCE_PAYMENT"));
    }
}
