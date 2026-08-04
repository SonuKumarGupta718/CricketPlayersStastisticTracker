package com.sonu.crickettracker.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

/**
 * MongoDB document holding the transient state of an active live match.
 * Accessible by both guests (for real-time updates) and admins (for scoring control).
 */
@Document(collection = "live_match_state")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LiveMatchState {

    @Id
    private String id; // Equal to ScheduledMatch.id
    
    private String teamA;
    private String teamB;
    
    private String battingTeam;
    private String bowlingTeam;
    
    private int runs;
    private int wickets;
    private int balls; // Total balls in the current innings
    private int target; // For the second innings
    private int innings; // 1 or 2
    
    // Scores of both teams
    private int teamARuns;
    private int teamAWickets;
    private int teamABalls;
    
    private int teamBRuns;
    private int teamBWickets;
    private int teamBBalls;
    
    // Current Active Players (Player IDs)
    private String strikerId;
    private String nonStrikerId;
    private String bowlerId;
    
    // Ball-by-ball log of the current over (e.g. ["1", "4", "Wd", "W", "6", "0"])
    @Builder.Default
    private List<String> recentBalls = new ArrayList<>();
    
    // Roster performance tracker for the match
    @Builder.Default
    private List<LivePlayerStats> playerStatsList = new ArrayList<>();

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LivePlayerStats {
        private String playerId;
        private String playerName;
        private String team;
        
        // Batting performance in this match
        private int runsScored;
        private int ballsFaced;
        private int fours;
        private int sixes;
        
        // Bowling performance in this match
        private double oversBowled;
        private int runsConceded;
        private int wicketsTaken;
    }
}
