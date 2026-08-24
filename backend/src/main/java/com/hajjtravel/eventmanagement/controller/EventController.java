package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.BlastRequest;
import com.hajjtravel.eventmanagement.dto.EventRequest;
import com.hajjtravel.eventmanagement.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getAllEvents() {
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
            @RequestBody EventRequest request,
            @RequestParam(defaultValue = "ADMIN") String role) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Event created", eventService.createEvent(request, role)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> updateEvent(
            @PathVariable Long id,
            @RequestBody EventRequest request,
            @RequestParam(defaultValue = "ADMIN") String role) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Event updated", eventService.updateEvent(id, request, role)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse> cancelEvent(
            @PathVariable Long id,
            @RequestParam(defaultValue = "ADMIN") String role) {
        try {
            eventService.cancelEvent(id, role);
            return ResponseEntity.ok(ApiResponse.ok("Event cancelled", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{id}/blast")
    public ResponseEntity<ApiResponse> blastNotification(
            @PathVariable Long id,
            @RequestBody BlastRequest request,
            @RequestParam(defaultValue = "ADMIN") String role) {
        try {
            int count = eventService.blastNotification(id, request, role);
            return ResponseEntity.ok(ApiResponse.ok("Blast sent to " + count + " customers", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
