package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.*;
import com.hajjtravel.eventmanagement.service.BookingService;
import com.hajjtravel.eventmanagement.service.CustomerSearchService;
import com.hajjtravel.eventmanagement.config.JwtAuthenticationFilter;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final CustomerSearchService customerSearchService;

    public BookingController(BookingService bookingService, CustomerSearchService customerSearchService) {
        this.bookingService = bookingService;
        this.customerSearchService = customerSearchService;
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
            @RequestBody BookingRequest request) {
        try {
            String role = extractRole();
            return ResponseEntity.ok(ApiResponse.ok("Booking created", bookingService.createBooking(request, role)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/with-customer")
    public ResponseEntity<ApiResponse> createBookingWithCustomer(
            @RequestParam("fullName") String fullName,
            @RequestParam("email") String email,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam(value = "city", required = false) String city,
            @RequestParam(value = "ktpImage", required = false) MultipartFile ktpImage,
            @RequestParam(value = "eventId", required = false) Long eventId,
            @RequestParam("productType") String productType,
            @RequestParam("nominalDp") java.math.BigDecimal nominalDp,
            @RequestParam(value = "plafonPembiayaan", required = false) java.math.BigDecimal plafonPembiayaan,
            @RequestParam(value = "tenorPengajuan", required = false) Integer tenorPengajuan,
            @RequestParam(value = "notes", required = false) String notes,
            @RequestParam(defaultValue = "ADMIN") String role) {
        try {
            var customer = customerSearchService.createCustomerWithKtp(fullName, email, phone, city,
                ktpImage != null ? ktpImage.getBytes() : null);

            BookingRequest bookingRequest = new BookingRequest();
            bookingRequest.setCustomerId(customer.getId());
            bookingRequest.setEventId(eventId);
            bookingRequest.setProductType(productType);
            bookingRequest.setNominalDp(nominalDp);
            bookingRequest.setPlafonPembiayaan(plafonPembiayaan);
            bookingRequest.setTenorPengajuan(tenorPengajuan);
            bookingRequest.setNotes(notes);

            return ResponseEntity.ok(ApiResponse.ok("Booking created with new customer",
                bookingService.createBooking(bookingRequest, role)));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to read KTP image: " + e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> updateBooking(
            @PathVariable Long id,
            @RequestBody BookingRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Booking updated", bookingService.updateBooking(id, request)));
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

    @PostMapping("/{id}/send-wa")
    public ResponseEntity<ApiResponse> sendBookingWhatsApp(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(bookingService.sendBookingWhatsApp(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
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

    private String extractRole() {
        Object details = SecurityContextHolder.getContext().getAuthentication().getDetails();
        if (details instanceof JwtAuthenticationFilter.JwtUserDetails jwtDetails) {
            return jwtDetails.getRole();
        }
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof Long) return "ADMIN";
        return "CUSTOMER";
    }
}
