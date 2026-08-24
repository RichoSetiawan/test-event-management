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
        if (!"ADMIN".equals(adminRole)) {
            throw new RuntimeException("Hanya admin yang bisa blast notifikasi");
        }
        Event event = getEventById(eventId);
        List<Customer> customers;

        if (request.getTargetCity() != null && !request.getTargetCity().isEmpty()) {
            boolean repeatOnly = request.getTargetRepeatOrderOnly() != null && request.getTargetRepeatOrderOnly();
            customers = customerRepository.findByCityWithFilter(request.getTargetCity(), repeatOnly);
        } else {
            customers = customerRepository.findAll();
        }

        int count = 0;
        for (Customer customer : customers) {
            Invitation invitation = new Invitation();
            invitation.setEvent(event);
            invitation.setCustomer(customer);
            invitation.setStatus("PENDING");
            invitationRepository.save(invitation);

            Notification notification = new Notification();
            notification.setCustomerId(customer.getId());
            notification.setTitle(request.getTitle() != null ? request.getTitle() : "Undangan Event: " + event.getTitle());
            notification.setMessage(request.getMessage() != null ? request.getMessage() : "Anda diundang ke " + event.getTitle());
            notification.setType("INVITATION");
            notificationRepository.save(notification);
            count++;
        }

        log.info("Blast notification sent to {} customers for event {}", count, event.getTitle());
        return count;
    }
}
