package com.sonu.crickettracker.repository;

import com.sonu.crickettracker.model.Player;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PlayerRepository extends MongoRepository<Player, String> {

    /**
     * Paginated search for players with filters for name, team, and role.
     * Empty strings will match all records.
     */
    Page<Player> findByNameContainingIgnoreCaseAndTeamContainingIgnoreCaseAndRoleContainingIgnoreCase(
            String name, String team, String role, Pageable pageable);

    List<Player> findByTeam(String team);

    List<Player> findByRole(String role);
}
