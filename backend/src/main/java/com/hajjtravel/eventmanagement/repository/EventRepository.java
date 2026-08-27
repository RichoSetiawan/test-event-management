package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByStatus(String status);

    List<Event> findByTargetCityAndStatus(String targetCity, String status);

    List<Event> findByTargetCity(String targetCity);

    List<Event> findByStatusOrderByEventDateDesc(String status);
}
