package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.*;
import com.hajjtravel.eventmanagement.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getAllBookings() {
        return ResponseEntity.ok(ApiResponse.ok("Bookings retrieved", bookingService.getAllBookings()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Booking retrieved", bookingService.getBookingById(id)));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse> getBookingsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok("Customer bookings", bookingService.getBookingsByCustomer(customerId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse> createBooking(
            @RequestBody BookingRequest request,
            @RequestParam(defaultValue = "ADMIN") String role) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Booking created", bookingService.createBooking(request, role)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse> updateBookingStatus(
            @PathVariable Long id,
            @RequestBody BookingStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Booking updated", bookingService.updateBookingStatus(id, request)));
    }

    @PutMapping("/{id}/respond")
    public ResponseEntity<ApiResponse> respondToBooking(
            @PathVariable Long id,
            @RequestBody BookingResponseRequest request,
            @RequestParam Long customerId) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Booking responded", bookingService.respondToBooking(id, request, customerId)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
