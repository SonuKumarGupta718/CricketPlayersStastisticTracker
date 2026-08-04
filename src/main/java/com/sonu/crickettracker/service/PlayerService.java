package com.sonu.crickettracker.service;

import com.sonu.crickettracker.model.Player;
import com.sonu.crickettracker.repository.PlayerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Service to manage Player CRUD and paginated query requests.
 */
@Service
public class PlayerService {

    @Autowired
    private PlayerRepository playerRepository;

    /**
     * Get a paginated list of players filtered by name, team, and role.
     */
    public Page<Player> searchPlayers(String name, String team, String role, 
                                     int page, int size, String sortBy, String sortDir) {
        
        // Handle default/empty parameters for clean database query
        String searchName = (name == null) ? "" : name.trim();
        String searchTeam = (team == null || team.equalsIgnoreCase("All")) ? "" : team.trim();
        String searchRole = (role == null || role.equalsIgnoreCase("All")) ? "" : role.trim();

        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        
        return playerRepository.findByNameContainingIgnoreCaseAndTeamContainingIgnoreCaseAndRoleContainingIgnoreCase(
                searchName, searchTeam, searchRole, pageable
        );
    }

    public Optional<Player> getPlayerById(String id) {
        return playerRepository.findById(id);
    }

    /**
     * Create a new player and initialize career statistics to 0.
     */
    public Player createPlayer(Player player) {
        player.setTotalMatches(0);
        player.setTotalRuns(0);
        player.setTotalBallsFaced(0);
        player.setFoursCount(0);
        player.setSixesCount(0);
        player.setBattingAverage(0.0);
        player.setBattingStrikeRate(0.0);
        player.setOversBowled(0.0);
        player.setRunsConceded(0);
        player.setWicketsTaken(0);
        player.setBowlingEconomy(0.0);
        player.setPlayerOfMatchAwards(0);
        return playerRepository.save(player);
    }

    /**
     * Update an existing player's details. Keep their career stats intact.
     */
    public Player updatePlayer(String id, Player playerDetails) {
        Player existingPlayer = playerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Player not found with ID: " + id));

        existingPlayer.setName(playerDetails.getName());
        existingPlayer.setTeam(playerDetails.getTeam());
        existingPlayer.setRole(playerDetails.getRole());
        existingPlayer.setNationality(playerDetails.getNationality());
        existingPlayer.setBattingStyle(playerDetails.getBattingStyle());
        existingPlayer.setBowlingStyle(playerDetails.getBowlingStyle());
        existingPlayer.setAge(playerDetails.getAge());
        existingPlayer.setJerseyNumber(playerDetails.getJerseyNumber());
        existingPlayer.setBasePrice(playerDetails.getBasePrice());
        existingPlayer.setDescription(playerDetails.getDescription());
        existingPlayer.setCapped(playerDetails.isCapped());
        existingPlayer.setCountryFlagCode(playerDetails.getCountryFlagCode());
        if (playerDetails.getImageUrl() != null) {
            existingPlayer.setImageUrl(playerDetails.getImageUrl());
        }

        return playerRepository.save(existingPlayer);
    }

    public void deletePlayer(String id) {
        if (!playerRepository.existsById(id)) {
            throw new IllegalArgumentException("Player not found with ID: " + id);
        }
        playerRepository.deleteById(id);
    }

    public Player save(Player player) {
        return playerRepository.save(player);
    }
}
