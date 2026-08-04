package com.sonu.crickettracker.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * MongoDB document representing a cricket player.
 * Contains both personal details and aggregated career statistics.
 */
@Document(collection = "players")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Player {

    @Id
    private String id;
    
    private String name;
    private String team;
    private String role; // e.g., "Batsman", "Bowler", "All-Rounder", "Wicket-keeper"
    private String nationality;
    private String battingStyle; // e.g., "Right-hand bat", "Left-hand bat"
    private String bowlingStyle; // e.g., "Right-arm fast", "Left-arm spin", "None"
    private int age;
    private int jerseyNumber;
    private double basePrice; // Base price in Lakhs/Crores for the IPL auction
    private String description;
    private boolean isCapped;
    private String countryFlagCode; // e.g., "IN", "AU", "ENG"
    private String imageUrl; // Static asset url or uploaded image URL

    // Aggregated Career Statistics
    private int totalMatches;
    private int totalRuns;
    private int totalBallsFaced;
    private int foursCount;
    private int sixesCount;
    private double battingAverage; // Runs scored / Dismissals (or simple Runs/Matches if not-out isn't tracked)
    private double battingStrikeRate; // (Runs / Balls faced) * 100
    
    private double oversBowled; // Saved as decimal representation of overs (e.g. 10.2 overs)
    private int runsConceded;
    private int wicketsTaken;
    private double bowlingEconomy; // (Runs Conceded / Balls Bowled) * 6
    private int playerOfMatchAwards;
}
