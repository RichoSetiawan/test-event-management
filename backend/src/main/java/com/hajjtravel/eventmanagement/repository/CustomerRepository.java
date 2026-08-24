package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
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

    boolean existsByEmail(String email);
}
