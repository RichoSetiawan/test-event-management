package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.BlastRequest;
import com.hajjtravel.eventmanagement.dto.EventRequest;
import com.hajjtravel.eventmanagement.model.Event;
import com.hajjtravel.eventmanagement.service.EventService;
import com.hajjtravel.eventmanagement.config.JwtAuthenticationFilter;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getAllEvents(
            @RequestParam(required = false) String city) {
        if (city != null && !city.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.ok("Events by city", eventService.getEventsByCity(city)));
        }
        return ResponseEntity.ok(ApiResponse.ok("Events retrieved", eventService.getAllEvents()));
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<ApiResponse> getEventsByCity(@PathVariable String city) {
        return ResponseEntity.ok(ApiResponse.ok("Events by city", eventService.getEventsByCity(city)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getEventById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Event retrieved", eventService.getEventById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse> createEvent(
            @RequestBody EventRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Event created", eventService.createEvent(request, extractRole())));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> updateEvent(
            @PathVariable Long id,
            @RequestBody EventRequest request) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Event updated", eventService.updateEvent(id, request, extractRole())));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse> cancelEvent(
            @PathVariable Long id) {
        try {
            eventService.cancelEvent(id, extractRole());
            return ResponseEntity.ok(ApiResponse.ok("Event cancelled", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{id}/blast")
    public ResponseEntity<ApiResponse> blastNotification(
            @PathVariable Long id,
            @RequestBody BlastRequest request) {
        try {
            int count = eventService.blastNotification(id, request, extractRole());
            return ResponseEntity.ok(ApiResponse.ok("Blast sent to " + count + " customers", Map.of("sent", count)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{id}/blast-preview")
    public ResponseEntity<ApiResponse> blastPreview(
            @PathVariable Long id,
            @RequestBody BlastRequest request) {
        try {
            long eligible = eventService.previewBlast(id, request, extractRole());
            return ResponseEntity.ok(ApiResponse.ok("Eligible customers", Map.of("eligible", eligible)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/image")
    public ResponseEntity<ApiResponse> uploadEventImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {
        try {
            Event event = eventService.getEventById(id);
            event.setImage(image.getBytes());
            return ResponseEntity.ok(ApiResponse.ok("Event image updated", eventService.updateEventImage(event)));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to read image: " + e.getMessage()));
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
