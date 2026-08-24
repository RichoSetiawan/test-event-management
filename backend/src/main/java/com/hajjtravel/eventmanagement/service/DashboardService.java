package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.model.Booking;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.model.Event;
import com.hajjtravel.eventmanagement.model.Invitation;
import com.hajjtravel.eventmanagement.repository.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final EventRepository eventRepository;
    private final CustomerRepository customerRepository;
    private final BookingRepository bookingRepository;
    private final InvitationRepository invitationRepository;

    public DashboardService(EventRepository eventRepository, CustomerRepository customerRepository,
                            BookingRepository bookingRepository, InvitationRepository invitationRepository) {
        this.eventRepository = eventRepository;
        this.customerRepository = customerRepository;
        this.bookingRepository = bookingRepository;
        this.invitationRepository = invitationRepository;
    }

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new LinkedHashMap<>();

        List<Event> allEvents = eventRepository.findAll();
        long totalEvents = allEvents.size();
        long activeEvents = allEvents.stream().filter(e -> "ACTIVE".equals(e.getStatus())).count();
        long cancelledEvents = allEvents.stream().filter(e -> "CANCELLED".equals(e.getStatus())).count();

        stats.put("totalEvents", totalEvents);
        stats.put("activeEvents", activeEvents);
        stats.put("cancelledEvents", cancelledEvents);

        List<Customer> allCustomers = customerRepository.findAll();
        long totalCustomers = allCustomers.size();
        long repeatCustomers = allCustomers.stream().filter(c -> Boolean.TRUE.equals(c.getIsRepeatOrder())).count();

        Map<String, Long> customersByCity = allCustomers.stream()
            .collect(Collectors.groupingBy(Customer::getCity, Collectors.counting()));
        stats.put("totalCustomers", totalCustomers);
        stats.put("repeatCustomers", repeatCustomers);
        stats.put("customersByCity", customersByCity);

        List<Invitation> allInvitations = invitationRepository.findAll();
        long totalInvitations = allInvitations.size();
        Map<String, Long> invitationStats = allInvitations.stream()
            .collect(Collectors.groupingBy(Invitation::getStatus, Collectors.counting()));
        long tertarik = invitationStats.getOrDefault("ACCEPTED", 0L);
        long tidakTertarik = invitationStats.getOrDefault("CANCELLED", 0L);
        long hold = invitationStats.getOrDefault("HOLD", 0L);
        long pending = invitationStats.getOrDefault("PENDING", 0L);

        stats.put("totalInvitations", totalInvitations);
        stats.put("tertarik", tertarik);
        stats.put("tidakTertarik", tidakTertarik);
        stats.put("holdInvitation", hold);
        stats.put("pendingInvitation", pending);

        List<Booking> allBookings = bookingRepository.findAll();
        long totalBookings = allBookings.size();
        Map<String, Long> bookingStats = allBookings.stream()
            .collect(Collectors.groupingBy(Booking::getStatus, Collectors.counting()));
        Map<String, Long> bookingResponseStats = allBookings.stream()
            .collect(Collectors.groupingBy(Booking::getCustomerResponse, Collectors.counting()));

        Set<Long> bookedCustomerIds = allBookings.stream()
            .map(b -> b.getCustomer().getId())
            .collect(Collectors.toSet());
        long customersWithBooking = bookedCustomerIds.size();
        long customersWithoutBooking = totalCustomers - customersWithBooking;

        stats.put("totalBookings", totalBookings);
        stats.put("bookingByStatus", bookingStats);
        stats.put("bookingByResponse", bookingResponseStats);
        stats.put("customersWithBooking", customersWithBooking);
        stats.put("customersWithoutBooking", customersWithoutBooking);

        List<Map<String, Object>> eventSummaries = new ArrayList<>();
        for (Event event : allEvents) {
            Map<String, Object> summary = new LinkedHashMap<>();
            summary.put("id", event.getId());
            summary.put("title", event.getTitle());
            summary.put("status", event.getStatus());
            summary.put("eventDate", event.getEventDate());
            summary.put("location", event.getLocation());

            List<Invitation> eventInvitations = allInvitations.stream()
                .filter(i -> i.getEvent().getId().equals(event.getId()))
                .collect(Collectors.toList());
            List<Booking> eventBookings = allBookings.stream()
                .filter(b -> b.getEvent() != null && b.getEvent().getId().equals(event.getId()))
                .collect(Collectors.toList());

            summary.put("totalInvited", eventInvitations.size());
            summary.put("accepted", eventInvitations.stream().filter(i -> "ACCEPTED".equals(i.getStatus())).count());
            summary.put("hold", eventInvitations.stream().filter(i -> "HOLD".equals(i.getStatus())).count());
            summary.put("cancelled", eventInvitations.stream().filter(i -> "CANCELLED".equals(i.getStatus())).count());
            summary.put("pending", eventInvitations.stream().filter(i -> "PENDING".equals(i.getStatus())).count());
            summary.put("totalBookings", eventBookings.size());

            eventSummaries.add(summary);
        }
        stats.put("eventSummaries", eventSummaries);

        return stats;
    }
}
