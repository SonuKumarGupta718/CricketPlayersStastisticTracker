package com.sonu.crickettracker.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * MongoDB document representing a team's standings in the points table.
 */
@Document(collection = "points_table")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PointsTable {

    @Id
    private String id;
    
    @Indexed(unique = true)
    private String teamName;
    
    private int played;
    private int won;
    private int lost;
    private int points;
}
