package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.BlastRequest;
import com.hajjtravel.eventmanagement.dto.EventRequest;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.model.Event;
import com.hajjtravel.eventmanagement.model.Invitation;
import com.hajjtravel.eventmanagement.model.Notification;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import com.hajjtravel.eventmanagement.repository.EventRepository;
import com.hajjtravel.eventmanagement.repository.InvitationRepository;
import com.hajjtravel.eventmanagement.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class EventService {

    private static final Logger log = LoggerFactory.getLogger(EventService.class);

    private final EventRepository eventRepository;
    private final CustomerRepository customerRepository;
    private final InvitationRepository invitationRepository;
    private final NotificationRepository notificationRepository;

    public EventService(EventRepository eventRepository, CustomerRepository customerRepository,
                        InvitationRepository invitationRepository, NotificationRepository notificationRepository) {
        this.eventRepository = eventRepository;
        this.customerRepository = customerRepository;
        this.invitationRepository = invitationRepository;
        this.notificationRepository = notificationRepository;
    }

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public List<Event> getEventsByCity(String city) {
        return eventRepository.findByTargetCityAndStatus(city, "ACTIVE");
    }

    public Event getEventById(Long id) {
        return eventRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Event not found: " + id));
    }

    @Transactional
    public Event createEvent(EventRequest request, String adminRole) {
        if (!"ADMIN".equals(adminRole)) {
            throw new RuntimeException("Hanya admin yang bisa membuat event");
        }
        LocalDateTime eventDate;
        String raw = request.getEventDate();
        if (raw.contains("T")) {
            eventDate = raw.length() == 16 ? LocalDateTime.parse(raw + ":00") : LocalDateTime.parse(raw);
        } else {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
            eventDate = LocalDateTime.parse(raw, formatter);
        }
        Event event = new Event();
        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setEventDate(eventDate);
        event.setLocation(request.getLocation());
        event.setTargetCity(request.getTargetCity());
        event.setTargetRepeatOrderOnly(request.getTargetRepeatOrderOnly() != null ? request.getTargetRepeatOrderOnly() : false);
        event.setStatus("ACTIVE");
        return eventRepository.save(event);
    }

    @Transactional
    public Event updateEventImage(Event event) {
        return eventRepository.save(event);
    }

    @Transactional
    public Event updateEvent(Long id, EventRequest request, String adminRole) {
        if (!"ADMIN".equals(adminRole)) {
            throw new RuntimeException("Hanya admin yang bisa edit event");
        }
        Event event = getEventById(id);

        if (request.getTitle() != null) event.setTitle(request.getTitle());
        if (request.getDescription() != null) event.setDescription(request.getDescription());
        if (request.getLocation() != null) event.setLocation(request.getLocation());
        if (request.getTargetCity() != null) event.setTargetCity(request.getTargetCity());
        if (request.getTargetRepeatOrderOnly() != null) event.setTargetRepeatOrderOnly(request.getTargetRepeatOrderOnly());

        if (request.getEventDate() != null) {
            String raw = request.getEventDate();
            LocalDateTime eventDate;
            if (raw.contains("T")) {
                eventDate = raw.length() == 16 ? LocalDateTime.parse(raw + ":00") : LocalDateTime.parse(raw);
            } else {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
                eventDate = LocalDateTime.parse(raw, formatter);
            }
            event.setEventDate(eventDate);
        }

        return eventRepository.save(event);
    }

    @Transactional
    public void cancelEvent(Long id, String adminRole) {
        if (!"ADMIN".equals(adminRole)) {
            throw new RuntimeException("Hanya admin yang bisa cancel event");
        }
        Event event = getEventById(id);
        event.setStatus("CANCELLED");
        eventRepository.save(event);
    }

    @Transactional
    public int blastNotification(Long eventId, BlastRequest request, String adminRole) {
        if (!"ADMIN".equals(adminRole) && !"SYAO".equals(adminRole)) {
            throw new RuntimeException("Hanya admin atau SYAO yang bisa blast notifikasi");
        }
        Event event = getEventById(eventId);
        boolean repeatOnly = request.getTargetRepeatOrderOnly() != null && request.getTargetRepeatOrderOnly();

        List<Customer> customers = resolveEligibleCustomers(event, request, repeatOnly);

        String title = request.getTitle() != null && !request.getTitle().isEmpty()
                ? request.getTitle() : "Undangan Event: " + event.getTitle();
        String message = request.getMessage() != null && !request.getMessage().isEmpty()
                ? request.getMessage() : "Anda diundang ke " + event.getTitle() + ". Terima undangan untuk mendapatkan QR code kehadiran.";

        int count = 0;
        for (Customer customer : customers) {
            if (invitationRepository.findByEventIdAndCustomerId(eventId, customer.getId()).isPresent()) {
                continue;
            }

            Invitation invitation = new Invitation();
            invitation.setEvent(event);
            invitation.setCustomer(customer);
            invitation.setStatus("PENDING");
            invitation = invitationRepository.save(invitation);

            Notification notification = new Notification();
            notification.setCustomerId(customer.getId());
            notification.setTitle(title);
            notification.setMessage(message);
            notification.setType("INVITATION");
            notification.setReferenceId(invitation.getId());
            notification.setReferenceType("INVITATION");
            notificationRepository.save(notification);
            count++;
        }

        log.info("Blast notification sent to {} customers for event {}", count, event.getTitle());
        return count;
    }

    public long previewBlast(Long eventId, BlastRequest request, String adminRole) {
        if (!"ADMIN".equals(adminRole) && !"SYAO".equals(adminRole)) {
            throw new RuntimeException("Hanya admin atau SYAO yang bisa blast notifikasi");
        }
        Event event = getEventById(eventId);
        boolean repeatOnly = request.getTargetRepeatOrderOnly() != null && request.getTargetRepeatOrderOnly();
        return resolveEligibleCustomers(event, request, repeatOnly).stream()
                .filter(c -> invitationRepository.findByEventIdAndCustomerId(eventId, c.getId()).isEmpty())
                .count();
    }

    private List<Customer> resolveEligibleCustomers(Event event, BlastRequest request, boolean repeatOnly) {
        List<String> cities = request.getCities();
        boolean hasCities = cities != null && !cities.isEmpty();
        String singleCity = request.getTargetCity();

        List<Customer> customers = new java.util.ArrayList<>();
        java.util.Set<Long> seen = new java.util.HashSet<>();

        if (hasCities) {
            for (String city : cities) {
                if (city == null || city.isEmpty()) continue;
                for (Customer c : customerRepository.findByCityWithFilter(city, repeatOnly)) {
                    if (seen.add(c.getId())) customers.add(c);
                }
            }
        } else if (singleCity != null && !singleCity.isEmpty()) {
            for (Customer c : customerRepository.findByCityWithFilter(singleCity, repeatOnly)) {
                if (seen.add(c.getId())) customers.add(c);
            }
        } else if (event.getTargetCity() != null && !event.getTargetCity().isEmpty()) {
            for (Customer c : customerRepository.findByCityWithFilter(event.getTargetCity(), repeatOnly)) {
                if (seen.add(c.getId())) customers.add(c);
            }
        } else {
            for (Customer c : customerRepository.findAll()) {
                if (repeatOnly && !Boolean.TRUE.equals(c.getIsRepeatOrder())) continue;
                if (seen.add(c.getId())) customers.add(c);
            }
        }
        return customers;
    }
}
