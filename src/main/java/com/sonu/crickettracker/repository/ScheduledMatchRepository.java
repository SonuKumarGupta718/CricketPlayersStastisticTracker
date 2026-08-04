package com.sonu.crickettracker.repository;

import com.sonu.crickettracker.model.ScheduledMatch;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScheduledMatchRepository extends MongoRepository<ScheduledMatch, String> {
    
    // Fetch all scheduled matches sorted by date
    List<ScheduledMatch> findAllByOrderByMatchDateAsc();
}
