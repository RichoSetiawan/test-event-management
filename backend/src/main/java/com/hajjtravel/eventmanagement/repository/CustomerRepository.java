package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    List<Customer> findByCity(String city);

    List<Customer> findByCityAndIsRepeatOrder(String city, Boolean isRepeatOrder);

    @Query("SELECT c FROM Customer c WHERE c.city = :city AND (:repeatOnly = false OR c.isRepeatOrder = true)")
    List<Customer> findByCityWithFilter(String city, boolean repeatOnly);

    Optional<Customer> findByUsername(String username);

    Optional<Customer> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("SELECT c FROM Customer c WHERE LOWER(c.fullName) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.email) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.phone) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Customer> searchCustomers(@Param("query") String query);

    List<Customer> findByRole(String role);

    List<Customer> findByRoleAndAssignedCity(String role, String assignedCity);
}
