package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.config.ProductConfig;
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

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
        applyProductRule(booking, request);
        booking.setAdminFeeStatus("BELUM");
        booking.setStatus("SENT");
        booking.setCustomerResponse("PENDING");
        booking.setNotes(request.getNotes());
        bookingRepository.save(booking);

        Notification notification = new Notification();
        notification.setCustomerId(customer.getId());
        notification.setTitle("Booking Baru dari Admin");
        notification.setMessage("Anda mendapatkan booking " + request.getProductType() +
            " dengan DP Rp " + booking.getNominalDp() + ". Silakan konfirmasi.");
        notification.setType("BOOKING");
        notificationRepository.save(notification);

        log.info("Booking created by admin for customer {} - product {}", customer.getFullName(), request.getProductType());
        return booking;
    }

    private void applyProductRule(Booking booking, BookingRequest request) {
        ProductConfig pc = ProductConfig.fromCode(request.getProductType());
        if (pc == null) {
            throw new RuntimeException("Produk tidak dikenal: " + request.getProductType());
        }

        if (pc.isDpRequired() && (request.getNominalDp() == null || request.getNominalDp().compareTo(BigDecimal.ZERO) <= 0)) {
            throw new RuntimeException(pc.getLabel() + " wajib mengisi nominal DP");
        }

        BigDecimal dp = request.getNominalDp() != null ? request.getNominalDp() : BigDecimal.ZERO;
        if (dp.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Nominal DP tidak boleh negatif");
        }
        if (dp.compareTo(pc.getMaxPlafon()) > 0) {
            throw new RuntimeException("Nominal DP/Dana melebihi plafon maksimal " + formatRupiah(pc.getMaxPlafon()));
        }
        booking.setNominalDp(dp);

        BigDecimal plafon = request.getPlafonPembiayaan() != null ? request.getPlafonPembiayaan() : pc.getMaxPlafon();
        if (plafon.compareTo(pc.getMaxPlafon()) > 0) {
            throw new RuntimeException("Plafon pembiayaan melebihi maksimal " + formatRupiah(pc.getMaxPlafon()));
        }
        if (plafon.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Plafon pembiayaan tidak boleh negatif");
        }
        booking.setPlafonPembiayaan(plafon);

        if (request.getTenorPengajuan() != null) {
            int tenor = request.getTenorPengajuan();
            if (tenor < 0) throw new RuntimeException("Tenor tidak boleh negatif");
            if (tenor > pc.getMaxTenor()) {
                throw new RuntimeException("Tenor maksimal " + pc.getMaxTenor() + " tahun untuk " + pc.getLabel());
            }
            booking.setTenorPengajuan(tenor);
        }
    }

    private String formatRupiah(BigDecimal amount) {
        return "Rp " + String.format("%,.0f", amount).replace(',', '.');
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
            ProductConfig pc = ProductConfig.fromCode(request.getProductType() != null ? request.getProductType() : booking.getProductType());
            BigDecimal dp = request.getNominalDp();
            if (dp.compareTo(BigDecimal.ZERO) < 0) throw new RuntimeException("Nominal DP tidak boleh negatif");
            if (pc != null && dp.compareTo(pc.getMaxPlafon()) > 0) {
                throw new RuntimeException("Nominal DP/Dana melebihi plafon maksimal " + formatRupiah(pc.getMaxPlafon()));
            }
            booking.setNominalDp(dp);
        }
        if (request.getPlafonPembiayaan() != null) {
            ProductConfig pc = ProductConfig.fromCode(request.getProductType() != null ? request.getProductType() : booking.getProductType());
            if (pc != null && request.getPlafonPembiayaan().compareTo(pc.getMaxPlafon()) > 0) {
                throw new RuntimeException("Plafon pembiayaan melebihi maksimal " + formatRupiah(pc.getMaxPlafon()));
            }
            if (request.getPlafonPembiayaan().compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException("Plafon pembiayaan tidak boleh negatif");
            }
            booking.setPlafonPembiayaan(request.getPlafonPembiayaan());
        }
        if (request.getTenorPengajuan() != null) {
            ProductConfig pc = ProductConfig.fromCode(request.getProductType() != null ? request.getProductType() : booking.getProductType());
            if (pc != null && request.getTenorPengajuan() > pc.getMaxTenor()) {
                throw new RuntimeException("Tenor maksimal " + pc.getMaxTenor() + " tahun untuk " + pc.getLabel());
            }
            booking.setTenorPengajuan(request.getTenorPengajuan());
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

        String phone = customer.getPhone().replaceAll("[^0-9]", "");
        if (phone.startsWith("0")) {
            phone = "62" + phone.substring(1);
        }

        ProductConfig pc = ProductConfig.fromCode(booking.getProductType());
        String productLabel = pc != null ? pc.getLabel() : booking.getProductType();
        String message = "Halo " + customer.getFullName()
            + ", kami dari Hajj Travel menginformasikan booking " + productLabel
            + " (#" + bookingId + "). Mohon konfirmasi.";
        String waLink = "https://wa.me/" + phone + "?text=" + URLEncoder.encode(message, StandardCharsets.UTF_8);

        Notification notification = new Notification();
        notification.setCustomerId(customer.getId());
        notification.setTitle("Booking Dikirim via WhatsApp");
        notification.setMessage("Booking " + booking.getProductType() + " telah dikirim ke WhatsApp " + customer.getPhone());
        notification.setType("BOOKING");
        notificationRepository.save(notification);

        Map<String, Object> data = new HashMap<>();
        data.put("phone", customer.getPhone());
        data.put("waLink", waLink);
        data.put("customerName", customer.getFullName());

        log.info("Booking {} WA link generated for customer {}", bookingId, customer.getFullName());
        return ApiResponse.ok("Link WhatsApp siap dibuka", data);
    }
}
