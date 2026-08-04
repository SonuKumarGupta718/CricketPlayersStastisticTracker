package com.sonu.crickettracker.dto;

import com.sonu.crickettracker.model.Player;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TeamStatsDTO {
    private String teamName;
    private int totalPlayers;
    private double averageAge;
    private List<Player> players;
}
