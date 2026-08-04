package com.sonu.crickettracker.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * MongoDB document representing an administrative user.
 * Annotated with @Document to map it to the 'users' collection.
 * Uses Lombok annotations for boilerplate getters, setters, constructors, and builder.
 */
@Document(collection = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    private String id;

    @Indexed(unique = true)
    private String username;

    private String password; // Will be stored as a BCrypt hash

    private String role; // Roles like "ROLE_ADMIN" or "ROLE_USER"
}
