package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.model.*;
import com.hajjtravel.eventmanagement.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsService.class);

    private final EventRepository eventRepository;
    private final CustomerRepository customerRepository;
    private final BookingRepository bookingRepository;
    private final InvitationRepository invitationRepository;
    private final AttendanceRepository attendanceRepository;
    private final EmailBlastLogRepository emailBlastLogRepository;

    public AnalyticsService(EventRepository eventRepository, CustomerRepository customerRepository,
                            BookingRepository bookingRepository, InvitationRepository invitationRepository,
                            AttendanceRepository attendanceRepository, EmailBlastLogRepository emailBlastLogRepository) {
        this.eventRepository = eventRepository;
        this.customerRepository = customerRepository;
        this.bookingRepository = bookingRepository;
        this.invitationRepository = invitationRepository;
        this.attendanceRepository = attendanceRepository;
        this.emailBlastLogRepository = emailBlastLogRepository;
    }

    public Map<String, Object> getPerformanceMetrics() {
        Map<String, Object> metrics = new LinkedHashMap<>();

        List<Event> allEvents = eventRepository.findAll();
        List<Booking> allBookings = bookingRepository.findAll();
        List<Invitation> allInvitations = invitationRepository.findAll();
        List<Customer> allCustomers = customerRepository.findAll();

        metrics.put("totalEvents", allEvents.size());
        metrics.put("activeEvents", allEvents.stream().filter(e -> "ACTIVE".equals(e.getStatus())).count());
        metrics.put("totalBookings", allBookings.size());
        metrics.put("totalInvitations", allInvitations.size());
        metrics.put("totalCustomers", allCustomers.size());

        long acceptedBookings = allBookings.stream().filter(b -> "ACCEPTED".equals(b.getStatus())).count();
        long cancelledBookings = allBookings.stream().filter(b -> "CANCELLED".equals(b.getStatus())).count();
        metrics.put("acceptedBookings", acceptedBookings);
        metrics.put("cancelledBookings", cancelledBookings);
        metrics.put("bookingAcceptanceRate", allBookings.isEmpty() ? 0.0 :
            Math.round((double) acceptedBookings / allBookings.size() * 10000.0) / 100.0);

        long acceptedInvitations = allInvitations.stream().filter(i -> "ACCEPTED".equals(i.getStatus())).count();
        long cancelledInvitations = allInvitations.stream().filter(i -> "CANCELLED".equals(i.getStatus())).count();
        long holdInvitations = allInvitations.stream().filter(i -> "HOLD".equals(i.getStatus())).count();
        metrics.put("acceptedInvitations", acceptedInvitations);
        metrics.put("cancelledInvitations", cancelledInvitations);
        metrics.put("holdInvitations", holdInvitations);
        metrics.put("invitationAcceptanceRate", allInvitations.isEmpty() ? 0.0 :
            Math.round((double) acceptedInvitations / allInvitations.size() * 10000.0) / 100.0);

        long totalAttendance = attendanceRepository.findAll().size();
        metrics.put("totalAttendance", totalAttendance);

        long repeatCustomers = allCustomers.stream().filter(c -> Boolean.TRUE.equals(c.getIsRepeatOrder())).count();
        metrics.put("repeatCustomers", repeatCustomers);
        metrics.put("repeatCustomerRate", allCustomers.isEmpty() ? 0.0 :
            Math.round((double) repeatCustomers / allCustomers.size() * 10000.0) / 100.0);

        Map<String, Long> customersByCity = allCustomers.stream()
            .collect(Collectors.groupingBy(Customer::getCity, Collectors.counting()));
        metrics.put("customersByCity", customersByCity);

        log.info("Performance metrics calculated");
        return metrics;
    }

    public Map<String, Object> getLeaderboard() {
        Map<String, Object> leaderboard = new LinkedHashMap<>();

        List<Object[]> bookingsByCustomer = bookingRepository.countBookingsByCustomer();
        List<Customer> allCustomers = customerRepository.findAll();
        Map<Long, Customer> customerMap = allCustomers.stream()
            .collect(Collectors.toMap(Customer::getId, c -> c));

        List<Map<String, Object>> topBookers = bookingsByCustomer.stream()
            .map(row -> {
                Map<String, Object> entry = new LinkedHashMap<>();
                Long customerId = (Long) row[0];
                Long count = (Long) row[1];
                Customer customer = customerMap.get(customerId);
                if (customer != null) {
                    entry.put("customerId", customerId);
                    entry.put("customerName", customer.getFullName());
                    entry.put("city", customer.getCity());
                    entry.put("bookingCount", count);
                }
                return entry;
            })
            .sorted((a, b) -> Long.compare((Long) b.get("bookingCount"), (Long) a.get("bookingCount")))
            .limit(10)
            .collect(Collectors.toList());
        leaderboard.put("topBookers", topBookers);

        List<Event> allEvents = eventRepository.findAll();
        List<Invitation> allInvitations = invitationRepository.findAll();
        List<Booking> allBookings = bookingRepository.findAll();

        List<Map<String, Object>> topEvents = allEvents.stream()
            .map(event -> {
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("eventId", event.getId());
                entry.put("eventTitle", event.getTitle());
                entry.put("eventDate", event.getEventDate());
                entry.put("city", event.getTargetCity());

                long invited = allInvitations.stream().filter(i -> i.getEvent().getId().equals(event.getId())).count();
                long accepted = allInvitations.stream()
                    .filter(i -> i.getEvent().getId().equals(event.getId()) && "ACCEPTED".equals(i.getStatus())).count();
                long eventBookings = allBookings.stream()
                    .filter(b -> b.getEvent() != null && b.getEvent().getId().equals(event.getId())).count();

                entry.put("totalInvited", invited);
                entry.put("accepted", accepted);
                entry.put("totalBookings", eventBookings);
                entry.put("conversionRate", invited == 0 ? 0.0 :
                    Math.round((double) eventBookings / invited * 10000.0) / 100.0);

                return entry;
            })
            .sorted((a, b) -> Long.compare((Long) b.get("totalBookings"), (Long) a.get("totalBookings")))
            .limit(10)
            .collect(Collectors.toList());
        leaderboard.put("topEvents", topEvents);

        Map<String, Long> customersByCity = allCustomers.stream()
            .collect(Collectors.groupingBy(Customer::getCity, Collectors.counting()));
        List<Map<String, Object>> cityLeaderboard = customersByCity.entrySet().stream()
            .map(entry -> {
                Map<String, Object> cityEntry = new LinkedHashMap<>();
                cityEntry.put("city", entry.getKey());
                cityEntry.put("customerCount", entry.getValue());

                long cityBookings = allBookings.stream()
                    .filter(b -> entry.getKey().equals(b.getCustomer().getCity())).count();
                cityEntry.put("bookingCount", cityBookings);

                return cityEntry;
            })
            .sorted((a, b) -> Long.compare((Long) b.get("bookingCount"), (Long) a.get("bookingCount")))
            .collect(Collectors.toList());
        leaderboard.put("cityLeaderboard", cityLeaderboard);

        return leaderboard;
    }

    public Map<String, Object> getTrendData() {
        Map<String, Object> trends = new LinkedHashMap<>();

        List<Booking> allBookings = bookingRepository.findAll();
        List<Invitation> allInvitations = invitationRepository.findAll();

        DateTimeFormatter monthFormatter = DateTimeFormatter.ofPattern("yyyy-MM");

        Map<String, Long> bookingsByMonth = allBookings.stream()
            .filter(b -> b.getCreatedAt() != null)
            .collect(Collectors.groupingBy(
                b -> b.getCreatedAt().format(monthFormatter),
                LinkedHashMap::new,
                Collectors.counting()
            ));
        trends.put("bookingsByMonth", bookingsByMonth);

        Map<String, Long> invitationsByMonth = allInvitations.stream()
            .filter(i -> i.getInvitedAt() != null)
            .collect(Collectors.groupingBy(
                i -> i.getInvitedAt().format(monthFormatter),
                LinkedHashMap::new,
                Collectors.counting()
            ));
        trends.put("invitationsByMonth", invitationsByMonth);

        List<Map<String, Object>> weeklyBookings = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 11; i >= 0; i--) {
            LocalDate weekStart = today.minusWeeks(i);
            LocalDate weekEnd = weekStart.plusWeeks(1);
            long count = allBookings.stream()
                .filter(b -> b.getCreatedAt() != null &&
                    !b.getCreatedAt().toLocalDate().isBefore(weekStart) &&
                    b.getCreatedAt().toLocalDate().isBefore(weekEnd))
                .count();
            Map<String, Object> weekData = new LinkedHashMap<>();
            weekData.put("week", weekStart.toString());
            weekData.put("count", count);
            weeklyBookings.add(weekData);
        }
        trends.put("weeklyBookings", weeklyBookings);

        long thisMonthBookings = allBookings.stream()
            .filter(b -> b.getCreatedAt() != null && b.getCreatedAt().getMonth() == LocalDateTime.now().getMonth()
                && b.getCreatedAt().getYear() == LocalDateTime.now().getYear())
            .count();
        long lastMonthBookings = allBookings.stream()
            .filter(b -> b.getCreatedAt() != null && b.getCreatedAt().getMonth() == LocalDateTime.now().minusMonths(1).getMonth()
                && b.getCreatedAt().getYear() == LocalDateTime.now().minusMonths(1).getYear())
            .count();
        trends.put("thisMonthBookings", thisMonthBookings);
        trends.put("lastMonthBookings", lastMonthBookings);
        trends.put("monthlyGrowth", lastMonthBookings == 0 ? 0.0 :
            Math.round((double) (thisMonthBookings - lastMonthBookings) / lastMonthBookings * 10000.0) / 100.0);

        return trends;
    }

    public Map<String, Object> getEventPerformance(Long eventId) {
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new RuntimeException("Event not found: " + eventId));

        Map<String, Object> performance = new LinkedHashMap<>();
        performance.put("eventId", event.getId());
        performance.put("eventTitle", event.getTitle());
        performance.put("eventDate", event.getEventDate());
        performance.put("eventLocation", event.getLocation());
        performance.put("eventStatus", event.getStatus());
        performance.put("targetCity", event.getTargetCity());

        List<Invitation> eventInvitations = invitationRepository.findByEventId(eventId);
        List<Booking> eventBookings = bookingRepository.findByEventId(eventId);
        List<Attendance> eventAttendance = attendanceRepository.findByEventIdOrderByScannedAtDesc(eventId);

        performance.put("totalInvited", eventInvitations.size());
        long acceptedInv = eventInvitations.stream().filter(i -> "ACCEPTED".equals(i.getStatus())).count();
        long cancelledInv = eventInvitations.stream().filter(i -> "CANCELLED".equals(i.getStatus())).count();
        long holdInv = eventInvitations.stream().filter(i -> "HOLD".equals(i.getStatus())).count();
        long pendingInv = eventInvitations.stream().filter(i -> "PENDING".equals(i.getStatus())).count();
        performance.put("acceptedInvitations", acceptedInv);
        performance.put("cancelledInvitations", cancelledInv);
        performance.put("holdInvitations", holdInv);
        performance.put("pendingInvitations", pendingInv);

        performance.put("totalBookings", eventBookings.size());
        long acceptedBooking = eventBookings.stream().filter(b -> "ACCEPTED".equals(b.getStatus())).count();
        long cancelledBooking = eventBookings.stream().filter(b -> "CANCELLED".equals(b.getStatus())).count();
        performance.put("acceptedBookings", acceptedBooking);
        performance.put("cancelledBookings", cancelledBooking);

        performance.put("totalAttendance", eventAttendance.size());
        performance.put("attendanceList", eventAttendance);

        long totalBlasts = emailBlastLogRepository.countByEventId(eventId);
        long sentBlasts = emailBlastLogRepository.countByEventIdAndStatus(eventId, "SENT");
        long failedBlasts = emailBlastLogRepository.countByEventIdAndStatus(eventId, "FAILED");
        performance.put("totalBlasts", totalBlasts);
        performance.put("sentBlasts", sentBlasts);
        performance.put("failedBlasts", failedBlasts);

        performance.put("invitationConversionRate", eventInvitations.isEmpty() ? 0.0 :
            Math.round((double) acceptedInv / eventInvitations.size() * 10000.0) / 100.0);
        performance.put("bookingConversionRate", eventInvitations.isEmpty() ? 0.0 :
            Math.round((double) eventBookings.size() / eventInvitations.size() * 10000.0) / 100.0);
        performance.put("attendanceRate", eventInvitations.isEmpty() ? 0.0 :
            Math.round((double) eventAttendance.size() / acceptedInv * 10000.0) / 100.0);

        return performance;
    }

    public Map<String, Object> getSyaoDashboard(String syaoCity) {
        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("city", syaoCity);

        List<Event> cityEvents = eventRepository.findByTargetCity(syaoCity);
        dashboard.put("totalEvents", cityEvents.size());
        dashboard.put("activeEvents", cityEvents.stream().filter(e -> "ACTIVE".equals(e.getStatus())).count());

        List<Invitation> allInvitations = invitationRepository.findAll();
        List<Booking> allBookings = bookingRepository.findAll();

        List<Long> cityEventIds = cityEvents.stream().map(Event::getId).collect(Collectors.toList());

        long cityInvitations = allInvitations.stream()
            .filter(i -> cityEventIds.contains(i.getEvent().getId())).count();
        long cityAcceptedInvitations = allInvitations.stream()
            .filter(i -> cityEventIds.contains(i.getEvent().getId()) && "ACCEPTED".equals(i.getStatus())).count();
        long cityBookings = allBookings.stream()
            .filter(b -> b.getEvent() != null && cityEventIds.contains(b.getEvent().getId())).count();
        long cityAcceptedBookings = allBookings.stream()
            .filter(b -> b.getEvent() != null && cityEventIds.contains(b.getEvent().getId()) && "ACCEPTED".equals(b.getStatus())).count();

        dashboard.put("totalInvitations", cityInvitations);
        dashboard.put("acceptedInvitations", cityAcceptedInvitations);
        dashboard.put("totalBookings", cityBookings);
        dashboard.put("acceptedBookings", cityAcceptedBookings);

        List<Customer> cityCustomers = customerRepository.findByCity(syaoCity);
        dashboard.put("totalCustomers", cityCustomers.size());
        dashboard.put("repeatCustomers", cityCustomers.stream().filter(c -> Boolean.TRUE.equals(c.getIsRepeatOrder())).count());

        List<Map<String, Object>> eventSummaries = new ArrayList<>();
        for (Event event : cityEvents) {
            Map<String, Object> summary = new LinkedHashMap<>();
            summary.put("id", event.getId());
            summary.put("title", event.getTitle());
            summary.put("status", event.getStatus());
            summary.put("eventDate", event.getEventDate());

            long eventInvCount = allInvitations.stream().filter(i -> i.getEvent().getId().equals(event.getId())).count();
            long eventAccepted = allInvitations.stream()
                .filter(i -> i.getEvent().getId().equals(event.getId()) && "ACCEPTED".equals(i.getStatus())).count();
            long eventBookingCount = allBookings.stream()
                .filter(b -> b.getEvent() != null && b.getEvent().getId().equals(event.getId())).count();

            summary.put("totalInvited", eventInvCount);
            summary.put("accepted", eventAccepted);
            summary.put("totalBookings", eventBookingCount);

            eventSummaries.add(summary);
        }
        dashboard.put("eventSummaries", eventSummaries);

        return dashboard;
    }
}
