package com.sonu.crickettracker.controller;

import com.sonu.crickettracker.dto.TeamStatsDTO;
import com.sonu.crickettracker.model.PointsTable;
import com.sonu.crickettracker.model.ScheduledMatch;
import com.sonu.crickettracker.service.TournamentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller handling Tournament tables, schedules, and Team roster aggregations.
 */
@RestController
@RequestMapping("/api/tournaments")
public class TournamentController {

    @Autowired
    private TournamentService tournamentService;

    /**
     * Fetch standings table sorted by points desc and wins desc.
     */
    @GetMapping("/points-table")
    public ResponseEntity<List<PointsTable>> getPointsTable() {
        return ResponseEntity.ok(tournamentService.getPointsTable());
    }

    /**
     * Fetch scheduled fixtures.
     */
    @GetMapping("/schedule")
    public ResponseEntity<List<ScheduledMatch>> getSchedule() {
        return ResponseEntity.ok(tournamentService.getSchedule());
    }

    /**
     * Schedule a new fixture between two teams. [Admin only]
     */
    @PostMapping("/schedule")
    public ResponseEntity<?> scheduleMatch(@RequestBody ScheduledMatch match) {
        try {
            ScheduledMatch savedMatch = tournamentService.scheduleMatch(match);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedMatch);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Fetch dynamic summaries of teams, including total rosters, player details, and average age.
     */
    @GetMapping("/teams")
    public ResponseEntity<List<TeamStatsDTO>> getTeamsOverview() {
        return ResponseEntity.ok(tournamentService.getTeamsOverview());
    }
}
