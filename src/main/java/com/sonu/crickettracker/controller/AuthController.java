package com.sonu.crickettracker.controller;

import com.sonu.crickettracker.config.JwtService;
import com.sonu.crickettracker.dto.AuthRequest;
import com.sonu.crickettracker.dto.AuthResponse;
import com.sonu.crickettracker.model.User;
import com.sonu.crickettracker.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * Controller handling user authentication requests (Registration & Login).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    /**
     * Endpoint to register a new admin user.
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest request) {
        try {
            User user = User.builder()
                    .username(request.getUsername())
                    .password(request.getPassword())
                    .role("ROLE_ADMIN") // Enforce Admin role for presentation purposes
                    .build();
            User registeredUser = userService.registerUser(user);
            return ResponseEntity.ok(registeredUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Endpoint to authenticate an admin user and return a JWT token.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        try {
            // Authenticate username and password through Spring Security
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );

            // Fetch user details to extract user role and generate token
            UserDetails userDetails = userService.loadUserByUsername(request.getUsername());
            String role = userDetails.getAuthorities().iterator().next().getAuthority();
            String token = jwtService.generateToken(userDetails.getUsername(), role);

            return ResponseEntity.ok(new AuthResponse(token, userDetails.getUsername(), role));
        } catch (Exception e) {
            return ResponseEntity.status(401).body("Invalid username or password!");
        }
    }
}
