package com.sonu.crickettracker.controller;

import com.sonu.crickettracker.model.Player;
import com.sonu.crickettracker.repository.PlayerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Controller handling sorted Leaderboards and side-by-side Player comparisons.
 */
@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    @Autowired
    private PlayerRepository playerRepository;

    /**
     * Get top 10 batsmen sorted by total runs.
     */
    @GetMapping("/top-runs")
    public ResponseEntity<List<Player>> getTopRuns() {
        List<Player> players = playerRepository.findAll(Sort.by(Sort.Direction.DESC, "totalRuns"))
                .stream()
                .limit(10)
                .collect(Collectors.toList());
        return ResponseEntity.ok(players);
    }

    /**
     * Get top 10 bowlers sorted by total wickets taken.
     */
    @GetMapping("/top-wickets")
    public ResponseEntity<List<Player>> getTopWickets() {
        List<Player> players = playerRepository.findAll(Sort.by(Sort.Direction.DESC, "wicketsTaken"))
                .stream()
                .limit(10)
                .collect(Collectors.toList());
        return ResponseEntity.ok(players);
    }

    /**
     * Get top 10 players sorted by sixes hit.
     */
    @GetMapping("/top-sixes")
    public ResponseEntity<List<Player>> getTopSixes() {
        List<Player> players = playerRepository.findAll(Sort.by(Sort.Direction.DESC, "sixesCount"))
                .stream()
                .limit(10)
                .collect(Collectors.toList());
        return ResponseEntity.ok(players);
    }

    /**
     * Get top 10 players sorted by Player of the Match awards.
     */
    @GetMapping("/top-pom")
    public ResponseEntity<List<Player>> getTopPOM() {
        List<Player> players = playerRepository.findAll(Sort.by(Sort.Direction.DESC, "playerOfMatchAwards"))
                .stream()
                .limit(10)
                .collect(Collectors.toList());
        return ResponseEntity.ok(players);
    }

    /**
     * Compare two players side-by-side using their IDs.
     */
    @GetMapping("/compare")
    public ResponseEntity<?> comparePlayers(
            @RequestParam String player1,
            @RequestParam String player2
    ) {
        Optional<Player> p1 = playerRepository.findById(player1);
        Optional<Player> p2 = playerRepository.findById(player2);

        if (p1.isEmpty() || p2.isEmpty()) {
            return ResponseEntity.badRequest().body("One or both players not found!");
        }

        Map<String, Player> comparison = new HashMap<>();
        comparison.put("player1", p1.get());
        comparison.put("player2", p2.get());

        return ResponseEntity.ok(comparison);
    }
}
