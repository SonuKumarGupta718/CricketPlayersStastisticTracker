package com.sonu.crickettracker.controller;

import com.sonu.crickettracker.model.LiveMatchState;
import com.sonu.crickettracker.model.ScheduledMatch;
import com.sonu.crickettracker.service.LiveMatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller handling Live Score logging endpoints.
 */
@RestController
@RequestMapping("/api/live")
public class LiveMatchController {

    @Autowired
    private LiveMatchService liveMatchService;

    /**
     * Start a live match using a scheduled match's ID. [Admin only]
     */
    @PostMapping("/start")
    public ResponseEntity<?> startMatch(@RequestParam String scheduledMatchId) {
        try {
            LiveMatchState state = liveMatchService.startMatch(scheduledMatchId);
            return ResponseEntity.ok(state);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Retrieve the running live scorecard.
     * Accessible by both guests and administrators.
     */
    @GetMapping("/active")
    public ResponseEntity<?> getActiveMatch() {
        return liveMatchService.getActiveMatch()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    /**
     * Record a ball result. [Admin only]
     */
    @PostMapping("/ball")
    public ResponseEntity<?> recordBall(
            @RequestParam String matchId,
            @RequestParam String type, // NORMAL, WICKET, WIDE, NO_BALL
            @RequestParam int runs,
            @RequestParam(required = false) String wicketType,
            @RequestParam(required = false) String strikerId,
            @RequestParam(required = false) String nonStrikerId,
            @RequestParam(required = false) String bowlerId
    ) {
        try {
            LiveMatchState state = liveMatchService.recordBall(
                    matchId, type, runs, wicketType, strikerId, nonStrikerId, bowlerId
            );
            return ResponseEntity.ok(state);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Trigger transition to second innings. [Admin only]
     */
    @PostMapping("/innings/switch")
    public ResponseEntity<?> switchInnings(@RequestParam String matchId) {
        try {
            LiveMatchState state = liveMatchService.switchInnings(matchId);
            return ResponseEntity.ok(state);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * End the live match and persist player career records. [Admin only]
     */
    @PostMapping("/end")
    public ResponseEntity<?> endMatch(
            @RequestParam String matchId,
            @RequestParam String resultText,
            @RequestParam(required = false) String winnerTeam,
            @RequestParam(required = false) String loserTeam,
            @RequestParam(required = false) String pomPlayerId
    ) {
        try {
            ScheduledMatch match = liveMatchService.endMatch(
                    matchId, resultText, winnerTeam, loserTeam, pomPlayerId
            );
            return ResponseEntity.ok(match);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
