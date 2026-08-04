package com.sonu.crickettracker.service;

import com.sonu.crickettracker.model.LiveMatchState;
import com.sonu.crickettracker.model.MatchStats;
import com.sonu.crickettracker.model.Player;
import com.sonu.crickettracker.model.ScheduledMatch;
import com.sonu.crickettracker.repository.LiveMatchStateRepository;
import com.sonu.crickettracker.repository.PlayerRepository;
import com.sonu.crickettracker.repository.ScheduledMatchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Service managing the Live Match Scoring Engine.
 * Handles state transitions and ball-by-ball updates.
 */
@Service
public class LiveMatchService {

    @Autowired
    private LiveMatchStateRepository liveMatchStateRepository;

    @Autowired
    private ScheduledMatchRepository scheduledMatchRepository;

    @Autowired
    private PlayerRepository playerRepository;

    @Autowired
    private MatchStatsService matchStatsService;

    @Autowired
    private TournamentService tournamentService;

    /**
     * Start a scheduled match. Moves ScheduledMatch to "LIVE" and initializes live state.
     */
    public LiveMatchState startMatch(String scheduledMatchId) {
        ScheduledMatch scheduledMatch = scheduledMatchRepository.findById(scheduledMatchId)
                .orElseThrow(() -> new IllegalArgumentException("Scheduled match not found: " + scheduledMatchId));

        scheduledMatch.setStatus("LIVE");
        scheduledMatchRepository.save(scheduledMatch);

        // Delete any stale live match state
        liveMatchStateRepository.deleteAll();

        LiveMatchState liveState = LiveMatchState.builder()
                .id(scheduledMatchId)
                .teamA(scheduledMatch.getTeamA())
                .teamB(scheduledMatch.getTeamB())
                .battingTeam(scheduledMatch.getTeamA()) // Team A bats first by default
                .bowlingTeam(scheduledMatch.getTeamB())
                .runs(0)
                .wickets(0)
                .balls(0)
                .innings(1)
                .target(0)
                .recentBalls(new ArrayList<>())
                .playerStatsList(new ArrayList<>())
                .build();

        // Seed the player stats list for all players in both teams
        List<Player> teamAPlayers = playerRepository.findByTeam(scheduledMatch.getTeamA());
        List<Player> teamBPlayers = playerRepository.findByTeam(scheduledMatch.getTeamB());

        for (Player p : teamAPlayers) {
            liveState.getPlayerStatsList().add(
                    LiveMatchState.LivePlayerStats.builder()
                            .playerId(p.getId())
                            .playerName(p.getName())
                            .team(p.getTeam())
                            .build()
            );
        }
        for (Player p : teamBPlayers) {
            liveState.getPlayerStatsList().add(
                    LiveMatchState.LivePlayerStats.builder()
                            .playerId(p.getId())
                            .playerName(p.getName())
                            .team(p.getTeam())
                            .build()
            );
        }

        return liveMatchStateRepository.save(liveState);
    }

    /**
     * Fetches the current running live match state.
     */
    public Optional<LiveMatchState> getActiveMatch() {
        List<LiveMatchState> states = liveMatchStateRepository.findAll();
        if (states.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(states.get(0));
    }

    /**
     * Record a ball event (Runs, Wicket, Wide, No Ball) and update live states.
     */
    public LiveMatchState recordBall(String matchId, String type, int runs, String wicketType, 
                                     String strikerId, String nonStrikerId, String bowlerId) {
        
        LiveMatchState state = liveMatchStateRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Live match not found: " + matchId));

        // Update active players in the match state
        state.setStrikerId(strikerId);
        state.setNonStrikerId(nonStrikerId);
        state.setBowlerId(bowlerId);

        LiveMatchState.LivePlayerStats striker = findLivePlayerStats(state, strikerId);
        LiveMatchState.LivePlayerStats bowler = findLivePlayerStats(state, bowlerId);

        boolean isOverComplete = false;

        switch (type.toUpperCase()) {
            case "NORMAL":
                state.setRuns(state.getRuns() + runs);
                state.setBalls(state.getBalls() + 1);

                if (striker != null) {
                    striker.setRunsScored(striker.getRunsScored() + runs);
                    striker.setBallsFaced(striker.getBallsFaced() + 1);
                    if (runs == 4) striker.setFours(striker.getFours() + 1);
                    if (runs == 6) striker.setSixes(striker.getSixes() + 1);
                }

                if (bowler != null) {
                    bowler.setRunsConceded(bowler.getRunsConceded() + runs);
                    bowler.setOversBowled(addBallToOvers(bowler.getOversBowled()));
                }

                state.getRecentBalls().add(String.valueOf(runs));
                
                // Rotates striker if odd runs
                if (runs % 2 != 0) {
                    rotateStriker(state);
                }
                break;

            case "WICKET":
                state.setWickets(state.getWickets() + 1);
                state.setBalls(state.getBalls() + 1);

                if (striker != null) {
                    striker.setBallsFaced(striker.getBallsFaced() + 1);
                }

                if (bowler != null) {
                    bowler.setWicketsTaken(bowler.getWicketsTaken() + 1);
                    bowler.setOversBowled(addBallToOvers(bowler.getOversBowled()));
                }

                state.getRecentBalls().add("W");
                
                // Striker got out - set to null so frontend forces choosing next batsman
                state.setStrikerId(null);
                break;

            case "WIDE":
                // 1 extra run added to team score and bowler conceded
                state.setRuns(state.getRuns() + 1 + runs); // runs here indicates any runs run during wide (byes)

                if (bowler != null) {
                    bowler.setRunsConceded(bowler.getRunsConceded() + 1 + runs);
                }

                state.getRecentBalls().add("Wd");
                // Rotation for odd runs run off wide
                if (runs % 2 != 0) {
                    rotateStriker(state);
                }
                break;

            case "NO_BALL":
                // 1 run penalty + runs scored off the bat
                state.setRuns(state.getRuns() + 1 + runs);

                if (striker != null) {
                    striker.setRunsScored(striker.getRunsScored() + runs);
                    striker.setBallsFaced(striker.getBallsFaced() + 1); // Faced is counted
                    if (runs == 4) striker.setFours(striker.getFours() + 1);
                    if (runs == 6) striker.setSixes(striker.getSixes() + 1);
                }

                if (bowler != null) {
                    bowler.setRunsConceded(bowler.getRunsConceded() + 1 + runs);
                }

                state.getRecentBalls().add("Nb");
                if (runs % 2 != 0) {
                    rotateStriker(state);
                }
                break;
        }

        // Check if an over is completed (6 legal balls)
        int legalBallsInOver = getLegalBallsInOver(state.getRecentBalls());
        if (legalBallsInOver >= 6) {
            isOverComplete = true;
            // Clear recent balls for next over
            state.setRecentBalls(new ArrayList<>());
            // Rotate striker at the end of over
            rotateStriker(state);
            // Reset active bowler to force admin to choose a new one
            state.setBowlerId(null);
        }

        return liveMatchStateRepository.save(state);
    }

    /**
     * Switch innings: 1st Innings finishes, Team B starts chase.
     */
    public LiveMatchState switchInnings(String matchId) {
        LiveMatchState state = liveMatchStateRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Live match not found: " + matchId));

        if (state.getInnings() == 1) {
            state.setInnings(2);
            state.setTarget(state.getRuns() + 1);
            
            // Save 1st innings details
            state.setTeamARuns(state.getRuns());
            state.setTeamAWickets(state.getWickets());
            state.setTeamABalls(state.getBalls());

            // Switch roles
            state.setBattingTeam(state.getTeamB());
            state.setBowlingTeam(state.getTeamA());
            
            // Reset score variables
            state.setRuns(0);
            state.setWickets(0);
            state.setBalls(0);
            state.setStrikerId(null);
            state.setNonStrikerId(null);
            state.setBowlerId(null);
            state.setRecentBalls(new ArrayList<>());
        }

        return liveMatchStateRepository.save(state);
    }

    /**
     * Conclude the match, write career records, update standings, and clean up live state.
     */
    public ScheduledMatch endMatch(String matchId, String resultText, String winnerTeam, String loserTeam, String pomPlayerId) {
        LiveMatchState state = liveMatchStateRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Live match not found: " + matchId));

        // 1. Update Scheduled Match info
        ScheduledMatch scheduledMatch = scheduledMatchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Scheduled match not found: " + matchId));
        
        scheduledMatch.setStatus("FINISHED");
        scheduledMatch.setResult(resultText);
        ScheduledMatch savedMatch = scheduledMatchRepository.save(scheduledMatch);

        // 2. Distribute points in the standings
        if (winnerTeam != null && loserTeam != null) {
            tournamentService.updatePointsTable(winnerTeam, loserTeam);
        }

        // 3. Write individual performance files (MatchStats) for active players
        String todayStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        
        for (LiveMatchState.LivePlayerStats stats : state.getPlayerStatsList()) {
            // Only write stats if they actually participated (batted or bowled)
            if (stats.getBallsFaced() > 0 || stats.getOversBowled() > 0) {
                boolean isPom = (pomPlayerId != null && pomPlayerId.equals(stats.getPlayerId()));
                
                MatchStats mStats = MatchStats.builder()
                        .playerId(stats.getPlayerId())
                        .playerName(stats.getPlayerName())
                        .playerTeam(stats.getTeam())
                        .matchDate(todayStr)
                        .runsScored(stats.getRunsScored())
                        .ballsFaced(stats.getBallsFaced())
                        .fours(stats.getFours())
                        .sixes(stats.getSixes())
                        .oversBowled(stats.getOversBowled())
                        .runsConceded(stats.getRunsConceded())
                        .wicketsTaken(stats.getWicketsTaken())
                        .isPlayerOfMatch(isPom)
                        .build();

                matchStatsService.addMatchStats(mStats);
            }
        }

        // 4. Delete the live state document to end active session
        liveMatchStateRepository.deleteById(matchId);

        return savedMatch;
    }

    // Helper: Rotate batsmen
    private void rotateStriker(LiveMatchState state) {
        String temp = state.getStrikerId();
        state.setStrikerId(state.getNonStrikerId());
        state.setNonStrikerId(temp);
    }

    // Helper: Add ball to overs decimal
    private double addBallToOvers(double currentOvers) {
        int whole = (int) currentOvers;
        int balls = (int) Math.round((currentOvers - whole) * 10);
        balls++;
        if (balls >= 6) {
            whole++;
            balls = 0;
        }
        return whole + (balls / 10.0);
    }

    // Helper: Retrieve player record in state list
    private LiveMatchState.LivePlayerStats findLivePlayerStats(LiveMatchState state, String playerId) {
        if (playerId == null) return null;
        return state.getPlayerStatsList().stream()
                .filter(p -> p.getPlayerId().equals(playerId))
                .findFirst()
                .orElse(null);
    }

    // Helper: Count legal balls in current over log (excludes wides and no balls)
    private int getLegalBallsInOver(List<String> recentBalls) {
        int legal = 0;
        for (String ball : recentBalls) {
            if (!ball.equalsIgnoreCase("Wd") && !ball.equalsIgnoreCase("Nb")) {
                legal++;
            }
        }
        return legal;
    }
}
