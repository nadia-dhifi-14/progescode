package com.progescode;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.jayway.jsonpath.JsonPath;

/**
 * Base class for integration tests: full application context, in-memory H2 database seeded with the demo
 * accounts, and a rollback after each test so tests stay independent.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public abstract class ApiTestSupport {

    protected static final String ADMIN_EMAIL = "admin@progescode.tn";
    protected static final String ADMIN_PASSWORD = "Admin123!";
    protected static final String ACCOUNTANT_EMAIL = "comptable@progescode.tn";
    protected static final String ACCOUNTANT_PASSWORD = "Comptable123!";

    @Autowired
    protected MockMvc mockMvc;

    protected String login(String email, String password) throws Exception {
        String body = """
                {"email": "%s", "password": "%s"}
                """.formatted(email, password);
        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + JsonPath.read(response, "$.token");
    }

    protected String adminToken() throws Exception {
        return login(ADMIN_EMAIL, ADMIN_PASSWORD);
    }

    protected String accountantToken() throws Exception {
        return login(ACCOUNTANT_EMAIL, ACCOUNTANT_PASSWORD);
    }
}
