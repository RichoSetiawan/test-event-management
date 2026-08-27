package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.BookingRequest;
import com.hajjtravel.eventmanagement.dto.BookingResponseRequest;
import com.hajjtravel.eventmanagement.dto.BookingStatusRequest;
import com.hajjtravel.eventmanagement.model.Booking;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.model.Event;
import com.hajjtravel.eventmanagement.model.Notification;
import com.hajjtravel.eventmanagement.repository.BookingRepository;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import com.hajjtravel.eventmanagement.repository.EventRepository;
import com.hajjtravel.eventmanagement.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);

    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final EventRepository eventRepository;
    private final NotificationRepository notificationRepository;
    private final StringRedisTemplate redisTemplate;

    public BookingService(BookingRepository bookingRepository, CustomerRepository customerRepository,
                          EventRepository eventRepository, NotificationRepository notificationRepository,
                          StringRedisTemplate redisTemplate) {
        this.bookingRepository = bookingRepository;
        this.customerRepository = customerRepository;
        this.eventRepository = eventRepository;
        this.notificationRepository = notificationRepository;
        this.redisTemplate = redisTemplate;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Booking not found: " + id));
    }

    public List<Booking> getBookingsByCustomer(Long customerId) {
        return bookingRepository.findByCustomerId(customerId);
    }

    public List<Booking> getBookingsByCustomerResponse(String response) {
        return bookingRepository.findByCustomerResponse(response);
    }

    @Transactional
    public Booking createBooking(BookingRequest request, String adminRole) {
        if (!"ADMIN".equals(adminRole)) {
            throw new RuntimeException("Hanya admin yang bisa membuat booking");
        }

        Customer customer = customerRepository.findById(request.getCustomerId())
            .orElseThrow(() -> new RuntimeException("Customer not found"));

        Event event = null;
        if (request.getEventId() != null) {
            event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new RuntimeException("Event not found"));
        }

        Booking booking = new Booking();
        booking.setCustomer(customer);
        booking.setEvent(event);
        booking.setProductType(request.getProductType());
        booking.setNominalDp(request.getNominalDp());
        booking.setAdminFeeStatus("BELUM");
        booking.setStatus("SENT");
        booking.setCustomerResponse("PENDING");
        booking.setNotes(request.getNotes());
        bookingRepository.save(booking);

        Notification notification = new Notification();
        notification.setCustomerId(customer.getId());
        notification.setTitle("Booking Baru dari Admin");
        notification.setMessage("Anda mendapatkan booking " + request.getProductType() +
            " dengan DP Rp " + request.getNominalDp() + ". Silakan konfirmasi.");
        notification.setType("BOOKING");
        notificationRepository.save(notification);

        log.info("Booking created by admin for customer {} - product {}", customer.getFullName(), request.getProductType());
        return booking;
    }

    @Transactional
    public Booking respondToBooking(Long bookingId, BookingResponseRequest request, Long customerId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Booking ini bukan milik customer ini");
        }

        String response = request.getResponse();
        switch (response.toUpperCase()) {
            case "AMBIL":
                booking.setCustomerResponse("AMBIL");
                booking.setStatus("ACCEPTED");
                booking.setRespondedAt(LocalDateTime.now());

                Notification acceptNotif = new Notification();
                acceptNotif.setCustomerId(customerId);
                acceptNotif.setTitle("Booking Dikonfirmasi");
                acceptNotif.setMessage("Booking " + booking.getProductType() + " Anda telah dikonfirmasi. Terima kasih!");
                acceptNotif.setType("BOOKING");
                notificationRepository.save(acceptNotif);
                break;

            case "CANCEL":
                booking.setCustomerResponse("CANCEL");
                booking.setStatus("CANCELLED");
                booking.setRespondedAt(LocalDateTime.now());

                Notification cancelNotif = new Notification();
                cancelNotif.setCustomerId(customerId);
                cancelNotif.setTitle("Booking Dibatalkan");
                cancelNotif.setMessage("Booking " + booking.getProductType() + " telah dibatalkan.");
                cancelNotif.setType("BOOKING");
                notificationRepository.save(cancelNotif);
                break;

            case "OTHERS":
                booking.setCustomerResponse("HOLD");
                booking.setStatus("HOLD");
                booking.setResponseReason(request.getReason());
                booking.setRespondedAt(LocalDateTime.now());

                redisTemplate.opsForValue().set(
                    "booking:hold:" + bookingId,
                    String.valueOf(System.currentTimeMillis()),
                    120, TimeUnit.HOURS
                );

                Notification holdNotif = new Notification();
                holdNotif.setCustomerId(customerId);
                holdNotif.setTitle("Booking Ditunda");
                holdNotif.setMessage("Booking " + booking.getProductType() + " ditunda. Kami akan menghubungi lagi dalam 5 hari.");
                holdNotif.setType("BOOKING");
                notificationRepository.save(holdNotif);
                break;

            default:
                throw new RuntimeException("Response tidak valid: " + response);
        }

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking updateBookingStatus(Long id, BookingStatusRequest request) {
        Booking booking = getBookingById(id);
        if (request.getStatus() != null) {
            booking.setStatus(request.getStatus());
        }
        if (request.getAdminFeeStatus() != null) {
            booking.setAdminFeeStatus(request.getAdminFeeStatus());
        }
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking updateBooking(Long id, BookingRequest request) {
        Booking booking = getBookingById(id);

        if (request.getCustomerId() != null) {
            Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));
            booking.setCustomer(customer);
        }
        if (request.getEventId() != null) {
            Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new RuntimeException("Event not found"));
            booking.setEvent(event);
        } else if (request.getEventId() == null && request.getNominalDp() != null) {
            booking.setEvent(null);
        }
        if (request.getProductType() != null) {
            booking.setProductType(request.getProductType());
        }
        if (request.getNominalDp() != null) {
            booking.setNominalDp(request.getNominalDp());
        }
        if (request.getNotes() != null) {
            booking.setNotes(request.getNotes());
        }

        log.info("Booking {} updated by admin", id);
        return bookingRepository.save(booking);
    }

    public ApiResponse sendBookingWhatsApp(Long bookingId) {
        Booking booking = getBookingById(bookingId);
        Customer customer = booking.getCustomer();

        if (customer.getPhone() == null || customer.getPhone().isBlank()) {
            return ApiResponse.error("Customer tidak memiliki nomor HP");
        }

        Notification notification = new Notification();
        notification.setCustomerId(customer.getId());
        notification.setTitle("Booking Dikirim via WhatsApp");
        notification.setMessage("Booking " + booking.getProductType() + " telah dikirim ke WhatsApp " + customer.getPhone());
        notification.setType("BOOKING");
        notificationRepository.save(notification);

        log.info("Booking {} WA notification created for customer {}", bookingId, customer.getFullName());
        return ApiResponse.ok("Notifikasi WA terkirim", null);
    }
}
