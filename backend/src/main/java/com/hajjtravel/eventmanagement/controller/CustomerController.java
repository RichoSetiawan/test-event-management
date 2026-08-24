package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.service.CustomerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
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
}
