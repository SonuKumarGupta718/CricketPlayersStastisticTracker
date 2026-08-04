package com.sonu.crickettracker.service;

import com.sonu.crickettracker.model.MatchStats;
import com.sonu.crickettracker.model.Player;
import com.sonu.crickettracker.repository.MatchStatsRepository;
import com.sonu.crickettracker.repository.PlayerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service managing MatchStats CRUD and dynamic Player career aggregation updates.
 */
@Service
public class MatchStatsService {

    @Autowired
    private MatchStatsRepository matchStatsRepository;

    @Autowired
    private PlayerRepository playerRepository;

    /**
     * Add new match stats for a player and trigger career statistics recalculation.
     */
    public MatchStats addMatchStats(MatchStats stats) {
        // Resolve Player name and team from DB for denormalized query storage
        Player player = playerRepository.findById(stats.getPlayerId())
                .orElseThrow(() -> new IllegalArgumentException("Player not found with ID: " + stats.getPlayerId()));
        
        stats.setPlayerName(player.getName());
        stats.setPlayerTeam(player.getTeam());
        // Align overs and oversBowled fields
        if (stats.getOvers() == 0 && stats.getOversBowled() != 0) {
            stats.setOvers(stats.getOversBowled());
        } else if (stats.getOversBowled() == 0 && stats.getOvers() != 0) {
            stats.setOversBowled(stats.getOvers());
        }

        MatchStats savedStats = matchStatsRepository.save(stats);
        
        // Trigger career stats update
        recalculateCareerStats(player.getId());
        
        return savedStats;
    }

    public List<MatchStats> getPlayerMatchHistory(String playerId) {
        return matchStatsRepository.findByPlayerIdOrderByMatchDateDesc(playerId);
    }

    /**
     * Recalculates career stats from scratch using all match statistics in the database.
     * This avoids floating point drift and ensures data integrity.
     */
    public void recalculateCareerStats(String playerId) {
        Player player = playerRepository.findById(playerId).orElse(null);
        if (player == null) return;

        List<MatchStats> allStats = matchStatsRepository.findByPlayerId(playerId);

        int totalMatches = allStats.size();
        int totalRuns = 0;
        int totalBallsFaced = 0;
        int foursCount = 0;
        int sixesCount = 0;
        int runsConceded = 0;
        int wicketsTaken = 0;
        int totalBallsBowled = 0;
        int pomAwards = 0;

        for (MatchStats match : allStats) {
            totalRuns += match.getRunsScored();
            totalBallsFaced += match.getBallsFaced();
            foursCount += match.getFours();
            sixesCount += match.getSixes();
            runsConceded += match.getRunsConceded();
            wicketsTaken += match.getWicketsTaken();
            if (match.isPlayerOfMatch()) {
                pomAwards++;
            }

            // Convert overs to total balls bowled. E.g., 3.2 overs -> 3 * 6 + 2 = 20 balls.
            double overs = match.getOversBowled();
            int wholeOvers = (int) overs;
            int remainingBalls = (int) Math.round((overs - wholeOvers) * 10);
            totalBallsBowled += (wholeOvers * 6) + remainingBalls;
        }

        // 1. Batting Averages and Strike Rates
        player.setTotalMatches(totalMatches);
        player.setTotalRuns(totalRuns);
        player.setTotalBallsFaced(totalBallsFaced);
        player.setFoursCount(foursCount);
        player.setSixesCount(sixesCount);
        player.setPlayerOfMatchAwards(pomAwards);

        // Average: Standard student simplified career average (Runs/Matches)
        if (totalMatches > 0) {
            player.setBattingAverage(Math.round(((double) totalRuns / totalMatches) * 100.0) / 100.0);
        } else {
            player.setBattingAverage(0.0);
        }

        if (totalBallsFaced > 0) {
            player.setBattingStrikeRate(Math.round(((double) totalRuns / totalBallsFaced * 100.0) * 100.0) / 100.0);
        } else {
            player.setBattingStrikeRate(0.0);
        }

        // 2. Bowling Economy and Wickets
        player.setRunsConceded(runsConceded);
        player.setWicketsTaken(wicketsTaken);
        
        // Convert total balls back to overs format (e.g., 20 balls -> 3.2 overs)
        int totalWholeOvers = totalBallsBowled / 6;
        int totalRemainingBalls = totalBallsBowled % 6;
        double oversAsDecimal = totalWholeOvers + (totalRemainingBalls / 10.0);
        player.setOversBowled(oversAsDecimal);

        if (totalBallsBowled > 0) {
            // Economy: (runsConceded / totalBallsBowled) * 6
            double economy = ((double) runsConceded / totalBallsBowled) * 6.0;
            player.setBowlingEconomy(Math.round(economy * 100.0) / 100.0);
        } else {
            player.setBowlingEconomy(0.0);
        }

        playerRepository.save(player);
    }
}
