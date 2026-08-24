package com.hajjtravel.eventmanagement.controller;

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

    public AuthController(CustomerRepository customerRepository, PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse> login(@RequestBody LoginRequest request) {
        Customer customer = customerRepository.findByUsername(request.getUsername()).orElse(null);
        if (customer == null || !passwordEncoder.matches(request.getPassword(), customer.getPasswordHash())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Username atau password salah"));
        }

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", customer.getId());
        userData.put("username", customer.getUsername());
        userData.put("fullName", customer.getFullName());
        userData.put("email", customer.getEmail());
        userData.put("city", customer.getCity());
        userData.put("role", customer.getRole());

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

        Map<String, Object> userData = new HashMap<>();
        userData.put("id", customer.getId());
        userData.put("username", customer.getUsername());
        userData.put("fullName", customer.getFullName());
        userData.put("role", customer.getRole());

        return ResponseEntity.ok(ApiResponse.ok("Register berhasil", userData));
    }
}
