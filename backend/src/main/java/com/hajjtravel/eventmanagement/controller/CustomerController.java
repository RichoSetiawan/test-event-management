package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.service.CustomerSearchService;
import com.hajjtravel.eventmanagement.service.CustomerService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;
    private final CustomerSearchService customerSearchService;

    public CustomerController(CustomerService customerService, CustomerSearchService customerSearchService) {
        this.customerService = customerService;
        this.customerSearchService = customerSearchService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getAllCustomers() {
        return ResponseEntity.ok(ApiResponse.ok("Customers retrieved", customerService.getAllCustomers()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Customer retrieved", customerService.getCustomerById(id)));
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<ApiResponse> getCustomersByCity(@PathVariable String city) {
        return ResponseEntity.ok(ApiResponse.ok("Customers by city", customerService.getCustomersByCity(city)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse> searchCustomers(@RequestParam String query) {
        return ResponseEntity.ok(ApiResponse.ok("Search results", customerSearchService.searchCustomers(query)));
    }

    @GetMapping("/{id}/ktp")
    public ResponseEntity<byte[]> getCustomerKtp(@PathVariable Long id) {
        try {
            var customer = customerSearchService.getCustomerWithKtp(id);
            if (customer.getKtpImage() == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(customer.getKtpImage());
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/with-ktp")
    public ResponseEntity<ApiResponse> createCustomerWithKtp(
            @RequestParam("fullName") String fullName,
            @RequestParam("email") String email,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam(value = "city", required = false) String city,
            @RequestParam(value = "ktpImage", required = false) MultipartFile ktpImage) {
        try {
            byte[] ktpBytes = ktpImage != null ? ktpImage.getBytes() : null;
            return ResponseEntity.ok(ApiResponse.ok("Customer created",
                customerSearchService.createCustomerWithKtp(fullName, email, phone, city, ktpBytes)));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to read KTP image: " + e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
