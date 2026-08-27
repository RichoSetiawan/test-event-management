package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerSearchService {

    private static final Logger log = LoggerFactory.getLogger(CustomerSearchService.class);

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerSearchService(CustomerRepository customerRepository, PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Customer> searchCustomers(String query) {
        if (query == null || query.trim().isEmpty()) {
            return customerRepository.findAll();
        }
        return customerRepository.searchCustomers(query.trim());
    }

    public Customer getCustomerWithKtp(Long customerId) {
        return customerRepository.findById(customerId)
            .orElseThrow(() -> new RuntimeException("Customer not found: " + customerId));
    }

    @Transactional
    public Customer createCustomerWithKtp(String fullName, String email, String phone,
                                           String city, byte[] ktpImage) {
        if (customerRepository.existsByEmail(email)) {
            throw new RuntimeException("Email sudah digunakan: " + email);
        }

        Customer customer = new Customer();
        customer.setFullName(fullName);
        customer.setEmail(email);
        customer.setPhone(phone);
        customer.setCity(city);
        customer.setKtpImage(ktpImage);
        customer.setUsername(email);
        customer.setPasswordHash(passwordEncoder.encode("default123"));
        customer.setRole("CUSTOMER");
        customer.setIsRepeatOrder(false);
        customer.setPhoneVerified(false);

        Customer saved = customerRepository.save(customer);
        log.info("Customer with KTP created: {} ({})", fullName, email);
        return saved;
    }
}
