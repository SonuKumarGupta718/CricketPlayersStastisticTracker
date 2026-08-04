package com.sonu.crickettracker.repository;

import com.sonu.crickettracker.model.MatchStats;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchStatsRepository extends MongoRepository<MatchStats, String> {
    
    // Retrieve historical performance for a specific player, ordered by match date descending
    List<MatchStats> findByPlayerIdOrderByMatchDateDesc(String playerId);
    
    List<MatchStats> findByPlayerId(String playerId);
}
