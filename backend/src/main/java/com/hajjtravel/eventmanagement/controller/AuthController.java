package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.config.JwtTokenProvider;
import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.LoginRequest;
import com.hajjtravel.eventmanagement.dto.RegisterRequest;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthController(CustomerRepository customerRepository, PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse> login(@RequestBody LoginRequest request) {
        Customer customer = customerRepository.findByUsername(request.getUsername())
            .or(() -> customerRepository.findByEmail(request.getUsername()))
            .orElse(null);
        if (customer == null || !passwordEncoder.matches(request.getPassword(), customer.getPasswordHash())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Username atau password salah"));
        }

        String token = tokenProvider.generateToken(customer.getId(), customer.getUsername(),
                customer.getRole(), customer.getCity());

        Map<String, Object> userData = new HashMap<>();
        userData.put("token", token);
        userData.put("id", customer.getId());
        userData.put("username", customer.getUsername());
        userData.put("fullName", customer.getFullName());
        userData.put("email", customer.getEmail());
        userData.put("city", customer.getCity());
        userData.put("role", customer.getRole());
        userData.put("assignedCity", customer.getAssignedCity());

        return ResponseEntity.ok(ApiResponse.ok("Login berhasil", userData));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse> register(@RequestBody RegisterRequest request) {
        if (customerRepository.findByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Username sudah digunakan"));
        }
        if (customerRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email sudah digunakan"));
        }

        Customer customer = new Customer();
        customer.setFullName(request.getFullName());
        customer.setEmail(request.getEmail());
        customer.setPhone(request.getPhone());
        customer.setCity(request.getCity());
        customer.setUsername(request.getUsername());
        customer.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        customer.setRole("CUSTOMER");

        customerRepository.save(customer);

        String token = tokenProvider.generateToken(customer.getId(), customer.getUsername(),
                customer.getRole(), customer.getCity());

        Map<String, Object> userData = new HashMap<>();
        userData.put("token", token);
        userData.put("id", customer.getId());
        userData.put("username", customer.getUsername());
        userData.put("fullName", customer.getFullName());
        userData.put("role", customer.getRole());

        return ResponseEntity.ok(ApiResponse.ok("Register berhasil", userData));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Token tidak valid"));
        }
        String token = authHeader.substring(7);
        if (!tokenProvider.validateToken(token)) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Token tidak valid"));
        }

        Long userId = tokenProvider.getUserIdFromToken(token);
        Customer customer = customerRepository.findById(userId).orElse(null);
        if (customer == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("User tidak ditemukan"));
        }

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", customer.getId());
        userData.put("username", customer.getUsername());
        userData.put("fullName", customer.getFullName());
        userData.put("email", customer.getEmail());
        userData.put("city", customer.getCity());
        userData.put("role", customer.getRole());
        userData.put("assignedCity", customer.getAssignedCity());

        return ResponseEntity.ok(ApiResponse.ok("User retrieved", userData));
    }
}
