package com.sonu.crickettracker.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * MongoDB document representing a scheduled cricket match.
 */
@Document(collection = "scheduled_matches")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScheduledMatch {

    @Id
    private String id;
    
    private String teamA;
    private String teamB;
    private String matchDate;
    private String status; // "SCHEDULED", "LIVE", "FINISHED"
    private String result; // e.g., "CSK won by 5 wickets", "MI won by 10 runs", or "TBD"
}
