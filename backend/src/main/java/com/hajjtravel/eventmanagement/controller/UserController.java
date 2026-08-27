package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.config.JwtTokenProvider;
import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public UserController(CustomerRepository customerRepository, PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getAllUsers() {
        List<Map<String, Object>> users = new ArrayList<>();
        for (Customer c : customerRepository.findAll()) {
            Map<String, Object> data = new LinkedHashMap<>();
            data.put("id", c.getId());
            data.put("fullName", c.getFullName());
            data.put("email", c.getEmail());
            data.put("phone", c.getPhone());
            data.put("city", c.getCity());
            data.put("username", c.getUsername());
            data.put("role", c.getRole());
            data.put("assignedCity", c.getAssignedCity());
            data.put("createdAt", c.getCreatedAt());
            users.add(data);
        }
        return ResponseEntity.ok(ApiResponse.ok("Users retrieved", users));
    }

    @PostMapping
    public ResponseEntity<ApiResponse> createUser(@RequestBody Map<String, String> request) {
        String fullName = request.get("fullName");
        String email = request.get("email");
        String phone = request.getOrDefault("phone", "");
        String city = request.getOrDefault("city", "");
        String username = request.get("username");
        String password = request.get("password");
        String role = request.getOrDefault("role", "CUSTOMER");
        String assignedCity = request.get("assignedCity");

        if (username == null || username.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Username harus diisi"));
        }
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email harus diisi"));
        }
        if (password == null || password.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Password harus diisi"));
        }
        if (customerRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Username sudah digunakan"));
        }
        if (customerRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email sudah digunakan"));
        }

        List<String> validRoles = List.of("SUPER_ADMIN", "ADMIN", "SYAO", "CUSTOMER");
        if (!validRoles.contains(role)) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Role tidak valid: " + role));
        }

        Customer customer = new Customer();
        customer.setFullName(fullName);
        customer.setEmail(email);
        customer.setPhone(phone);
        customer.setCity(city);
        customer.setUsername(username);
        customer.setPasswordHash(passwordEncoder.encode(password));
        customer.setRole(role);
        if ("SYAO".equals(role) && assignedCity != null) {
            customer.setAssignedCity(assignedCity);
        }

        customerRepository.save(customer);

        Map<String, Object> userData = new LinkedHashMap<>();
        userData.put("id", customer.getId());
        userData.put("fullName", customer.getFullName());
        userData.put("email", customer.getEmail());
        userData.put("phone", customer.getPhone());
        userData.put("city", customer.getCity());
        userData.put("username", customer.getUsername());
        userData.put("role", customer.getRole());
        userData.put("assignedCity", customer.getAssignedCity());

        return ResponseEntity.ok(ApiResponse.ok("User berhasil dibuat", userData));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> updateUser(@PathVariable Long id, @RequestBody Map<String, String> request) {
        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User tidak ditemukan"));

        if (request.containsKey("fullName")) customer.setFullName(request.get("fullName"));
        if (request.containsKey("email")) customer.setEmail(request.get("email"));
        if (request.containsKey("phone")) customer.setPhone(request.get("phone"));
        if (request.containsKey("city")) customer.setCity(request.get("city"));
        if (request.containsKey("role")) customer.setRole(request.get("role"));
        if (request.containsKey("assignedCity")) customer.setAssignedCity(request.get("assignedCity"));
        if (request.containsKey("password") && request.get("password") != null && !request.get("password").isEmpty()) {
            customer.setPasswordHash(passwordEncoder.encode(request.get("password")));
        }

        customerRepository.save(customer);
        return ResponseEntity.ok(ApiResponse.ok("User berhasil diupdate", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable Long id) {
        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User tidak ditemukan"));
        if ("SUPER_ADMIN".equals(customer.getRole())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Tidak bisa menghapus Super Admin"));
        }
        customerRepository.delete(customer);
        return ResponseEntity.ok(ApiResponse.ok("User berhasil dihapus", null));
    }
}
