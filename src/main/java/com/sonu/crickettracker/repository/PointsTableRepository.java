package com.sonu.crickettracker.repository;

import com.sonu.crickettracker.model.PointsTable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PointsTableRepository extends MongoRepository<PointsTable, String> {
    
    // Fetch current tournament points table ordered by total points desc, then won matches desc
    List<PointsTable> findAllByOrderByPointsDescWonDescTeamNameAsc();
    
    Optional<PointsTable> findByTeamName(String teamName);
}
