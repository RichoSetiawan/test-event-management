package com.hajjtravel.eventmanagement.config;

import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(CustomerRepository customerRepository, PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        boolean needsRehash = System.getProperty("force.rehash", "false").equals("true");

        for (Customer c : customerRepository.findAll()) {
            boolean needsUpdate = false;

            String hash = c.getPasswordHash();
            boolean hashInvalid = hash == null || hash.isEmpty() ||
                !passwordEncoder.matches("customer123", hash);

            if (hashInvalid) {
                c.setPasswordHash(passwordEncoder.encode("customer123"));
                needsUpdate = true;
                log.info("Reset password for customer: {} (was invalid)", c.getFullName());
            }

            if (c.getUsername() == null || c.getUsername().isEmpty()) {
                String uname = c.getFullName().toLowerCase().replaceAll("[^a-z0-9]", "");
                if (customerRepository.findByUsername(uname).isPresent()) {
                    uname = uname + c.getId();
                }
                c.setUsername(uname);
                needsUpdate = true;
            }

            if (c.getRole() == null || c.getRole().isEmpty()) {
                c.setRole("CUSTOMER");
                needsUpdate = true;
            }

            if (needsUpdate) {
                customerRepository.save(c);
            }
        }

        customerRepository.findByEmail("ahmad@gmail.com").ifPresent(c -> {
            if (customerRepository.findByUsername("ahmad").isEmpty()) {
                c.setUsername("ahmad");
                customerRepository.save(c);
                log.info("Set demo username ahmad for {}", c.getFullName());
            }
        });

        if (customerRepository.findByUsername("admin").isEmpty()) {            Customer admin = new Customer();
            admin.setFullName("Administrator");
            admin.setEmail("admin@hajjtravel.com");
            admin.setPhone("080000000000");
            admin.setCity("Jakarta");
            admin.setIsRepeatOrder(false);
            admin.setUsername("admin");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRole("ADMIN");
            customerRepository.save(admin);
            log.info("Created admin user: admin / admin123");
        } else {
            Customer admin = customerRepository.findByUsername("admin").orElse(null);
            if (admin != null && !passwordEncoder.matches("admin123", admin.getPasswordHash())) {
                admin.setPasswordHash(passwordEncoder.encode("admin123"));
                customerRepository.save(admin);
                log.info("Reset admin password to admin123");
            }
        }

        String[] syaoUsernames = {"syao_jakarta", "syao_surabaya", "syao_bogor", "syao_depok"};
        for (String uname : syaoUsernames) {
            customerRepository.findByUsername(uname).ifPresent(c -> {
                if (!passwordEncoder.matches("syao123", c.getPasswordHash())) {
                    c.setPasswordHash(passwordEncoder.encode("syao123"));
                    customerRepository.save(c);
                    log.info("Reset password for SYAO: {}", uname);
                }
            });
        }

        customerRepository.findByUsername("superadmin").ifPresent(c -> {
            if (!passwordEncoder.matches("superadmin123", c.getPasswordHash())) {
                c.setPasswordHash(passwordEncoder.encode("superadmin123"));
                customerRepository.save(c);
                log.info("Reset password for superadmin");
            }
        });

        log.info("Data initialization completed. Total customers: {}", customerRepository.count());
    }
}
