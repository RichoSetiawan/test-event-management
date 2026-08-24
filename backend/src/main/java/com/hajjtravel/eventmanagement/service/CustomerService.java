package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Customer not found: " + id));
    }

    public List<Customer> getCustomersByCity(String city) {
        return customerRepository.findByCity(city);
    }
}
