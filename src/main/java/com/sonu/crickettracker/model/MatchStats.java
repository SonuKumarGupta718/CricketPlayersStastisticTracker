package com.sonu.crickettracker.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * MongoDB document representing statistics for a player in a specific match.
 */
@Document(collection = "match_stats")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchStats {

    @Id
    private String id;
    
    private String playerId; // Reference to Player.id
    private String playerName; // Denormalized for easier rendering/sorting
    private String playerTeam; // Denormalized for easier rendering/sorting
    private String matchDate;
    
    // Batting stats
    private int runsScored;
    private int ballsFaced;
    private int fours;
    private int sixes;
    
    // Bowling stats
    private double oversBowled; // Overs bowled in decimal representation (e.g., 3.2 for 3 overs 2 balls)
    private int runsConceded;
    private int wicketsTaken;
    private double overs; // Kept to match exact schema requirement; identical to oversBowled
    
    private boolean isPlayerOfMatch;
}
