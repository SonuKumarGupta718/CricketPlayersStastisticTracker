package com.sonu.crickettracker.service;

import com.sonu.crickettracker.dto.TeamStatsDTO;
import com.sonu.crickettracker.model.Player;
import com.sonu.crickettracker.model.PointsTable;
import com.sonu.crickettracker.model.ScheduledMatch;
import com.sonu.crickettracker.repository.PlayerRepository;
import com.sonu.crickettracker.repository.PointsTableRepository;
import com.sonu.crickettracker.repository.ScheduledMatchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service managing standings points table, match scheduling, and dynamic team roster aggregation.
 */
@Service
public class TournamentService {

    @Autowired
    private PointsTableRepository pointsTableRepository;

    @Autowired
    private ScheduledMatchRepository scheduledMatchRepository;

    @Autowired
    private PlayerRepository playerRepository;

    public List<PointsTable> getPointsTable() {
        return pointsTableRepository.findAllByOrderByPointsDescWonDescTeamNameAsc();
    }

    public List<ScheduledMatch> getSchedule() {
        return scheduledMatchRepository.findAllByOrderByMatchDateAsc();
    }

    public ScheduledMatch scheduleMatch(ScheduledMatch match) {
        match.setStatus("SCHEDULED");
        match.setResult("TBD");
        return scheduledMatchRepository.save(match);
    }

    /**
     * Compute team aggregates (player roster, count, average age) dynamically from Player data.
     */
    public List<TeamStatsDTO> getTeamsOverview() {
        List<Player> allPlayers = playerRepository.findAll();
        
        // Group players by their team name
        Map<String, List<Player>> playersByTeam = allPlayers.stream()
                .filter(p -> p.getTeam() != null && !p.getTeam().trim().isEmpty())
                .collect(Collectors.groupingBy(Player::getTeam));

        List<TeamStatsDTO> overview = new ArrayList<>();
        
        for (Map.Entry<String, List<Player>> entry : playersByTeam.entrySet()) {
            String teamName = entry.getKey();
            List<Player> teamPlayers = entry.getValue();
            
            // Calculate average age
            double avgAge = teamPlayers.stream()
                    .mapToInt(Player::getAge)
                    .average()
                    .orElse(0.0);
            // Round to 1 decimal place
            avgAge = Math.round(avgAge * 10.0) / 10.0;

            overview.add(TeamStatsDTO.builder()
                    .teamName(teamName)
                    .totalPlayers(teamPlayers.size())
                    .averageAge(avgAge)
                    .players(teamPlayers)
                    .build());
        }
        
        return overview;
    }

    /**
     * Updates the tournament points table by adding a win for the winner and a loss for the loser.
     */
    public void updatePointsTable(String winnerTeam, String loserTeam) {
        updateTeamRecord(winnerTeam, true);
        updateTeamRecord(loserTeam, false);
    }

    private void updateTeamRecord(String teamName, boolean isWin) {
        Optional<PointsTable> existingRecord = pointsTableRepository.findByTeamName(teamName);
        PointsTable record;
        
        if (existingRecord.isPresent()) {
            record = existingRecord.get();
        } else {
            record = PointsTable.builder()
                    .teamName(teamName)
                    .played(0)
                    .won(0)
                    .lost(0)
                    .points(0)
                    .build();
        }

        record.setPlayed(record.getPlayed() + 1);
        if (isWin) {
            record.setWon(record.getWon() + 1);
            record.setPoints(record.getPoints() + 2); // 2 Points for a win
        } else {
            record.setLost(record.getLost() + 1);
        }

        pointsTableRepository.save(record);
    }
}
