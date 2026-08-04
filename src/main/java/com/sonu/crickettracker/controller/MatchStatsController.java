package com.sonu.crickettracker.controller;

import com.sonu.crickettracker.model.MatchStats;
import com.sonu.crickettracker.service.MatchStatsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller handling Match statistics logging and history retrieval.
 */
@RestController
@RequestMapping("/api/stats")
public class MatchStatsController {

    @Autowired
    private MatchStatsService matchStatsService;

    /**
     * Submit manual performance stats for a player.
     * Recalculates their career totals on save. [Admin only]
     */
    @PostMapping
    public ResponseEntity<?> addMatchStats(@RequestBody MatchStats stats) {
        try {
            MatchStats savedStats = matchStatsService.addMatchStats(stats);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedStats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Get the match-by-match statistics logs of a specific player.
     */
    @GetMapping("/player/{playerId}")
    public ResponseEntity<List<MatchStats>> getPlayerHistory(@PathVariable String playerId) {
        List<MatchStats> history = matchStatsService.getPlayerMatchHistory(playerId);
        return ResponseEntity.ok(history);
    }
}
