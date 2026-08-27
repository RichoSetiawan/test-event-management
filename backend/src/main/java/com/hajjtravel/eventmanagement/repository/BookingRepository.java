package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomerId(Long customerId);

    List<Booking> findByStatus(String status);

    List<Booking> findByCustomerIdAndStatus(Long customerId, String status);

    List<Booking> findByCustomerResponse(String customerResponse);

    List<Booking> findByEventId(Long eventId);

    @Query("SELECT b FROM Booking b WHERE b.event.id = :eventId AND b.customer.city = :city")
    List<Booking> findByEventIdAndCustomerCity(@Param("eventId") Long eventId, @Param("city") String city);

    @Query("SELECT b.event.id, COUNT(b) FROM Booking b WHERE b.event IS NOT NULL GROUP BY b.event.id")
    List<Object[]> countBookingsByEvent();

    @Query("SELECT b.customer.id, COUNT(b) FROM Booking b GROUP BY b.customer.id")
    List<Object[]> countBookingsByCustomer();
}
