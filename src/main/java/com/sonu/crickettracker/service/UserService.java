package com.sonu.crickettracker.service;

import com.sonu.crickettracker.model.User;
import com.sonu.crickettracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Lazy;

import java.util.Collections;

/**
 * Service to manage administrative users.
 * Implements UserDetailsService for Integration with Spring Security authentication flow.
 */
@Service
public class UserService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    @Lazy
    private PasswordEncoder passwordEncoder;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));

        // Returns standard Spring Security UserDetails object mapping roles
        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                Collections.singletonList(new SimpleGrantedAuthority(user.getRole()))
        );
    }

    /**
     * Register a new admin user. Password is encrypted before saving.
     */
    public User registerUser(User user) {
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Username already exists!");
        }
        
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        
        // Enforce role formatting
        if (user.getRole() == null || !user.getRole().startsWith("ROLE_")) {
            user.setRole("ROLE_ADMIN");
        }
        
        return userRepository.save(user);
    }
}
