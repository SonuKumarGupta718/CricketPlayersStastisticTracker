package com.sonu.crickettracker.config;

import com.sonu.crickettracker.model.Player;
import com.sonu.crickettracker.model.PointsTable;
import com.sonu.crickettracker.model.ScheduledMatch;
import com.sonu.crickettracker.model.User;
import com.sonu.crickettracker.repository.PlayerRepository;
import com.sonu.crickettracker.repository.PointsTableRepository;
import com.sonu.crickettracker.repository.ScheduledMatchRepository;
import com.sonu.crickettracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

/**
 * Data seeder that initializes the MongoDB database with admin credentials,
 * realistic IPL player profiles, points table records, and match fixtures
 * on startup if the database is empty.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PlayerRepository playerRepository;

    @Autowired
    private PointsTableRepository pointsTableRepository;

    @Autowired
    private ScheduledMatchRepository scheduledMatchRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        seedAdminUser();
        seedPlayers();
        seedPointsTable();
        seedScheduledMatches();
    }

    private void seedAdminUser() {
        // Delete existing admin user if present to reset credentials for demo predictability
        userRepository.findByUsername("admin").ifPresent(user -> userRepository.delete(user));

        User admin = User.builder()
                .username("admin")
                .password(passwordEncoder.encode("admin123"))
                .role("ROLE_ADMIN")
                .build();
        userRepository.save(admin);
        System.out.println(">>> SEEDER: Seeded/Reset default Admin user [admin / admin123]");
    }

    private void seedPlayers() {
        if (playerRepository.count() == 0) {
            List<Player> players = Arrays.asList(
                // 1. Virat Kohli
                Player.builder()
                        .name("Virat Kohli")
                        .team("Royal Challengers Bengaluru")
                        .role("Batsman")
                        .nationality("Indian")
                        .battingStyle("Right-hand bat")
                        .bowlingStyle("Right-arm medium")
                        .age(37)
                        .jerseyNumber(18)
                        .basePrice(15.0)
                        .description("One of the greatest modern-day batsmen, famous for his chasing ability and consistency.")
                        .isCapped(true)
                        .countryFlagCode("IN")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(244)
                        .totalRuns(7624)
                        .totalBallsFaced(5860)
                        .foursCount(680)
                        .sixesCount(250)
                        .battingAverage(38.2)
                        .battingStrikeRate(130.1)
                        .oversBowled(4.0)
                        .runsConceded(32)
                        .wicketsTaken(4)
                        .bowlingEconomy(8.0)
                        .playerOfMatchAwards(17)
                        .build(),
                
                // 2. Rohit Sharma
                Player.builder()
                        .name("Rohit Sharma")
                        .team("Mumbai Indians")
                        .role("Batsman")
                        .nationality("Indian")
                        .battingStyle("Right-hand bat")
                        .bowlingStyle("Right-arm offbreak")
                        .age(38)
                        .jerseyNumber(45)
                        .basePrice(16.0)
                        .description("The Hitman of Indian cricket, known for his elegant pull shots and 5 IPL captaincy titles.")
                        .isCapped(true)
                        .countryFlagCode("IN")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(250)
                        .totalRuns(6472)
                        .totalBallsFaced(4970)
                        .foursCount(590)
                        .sixesCount(280)
                        .battingAverage(29.8)
                        .battingStrikeRate(130.2)
                        .oversBowled(15.0)
                        .runsConceded(120)
                        .wicketsTaken(15)
                        .bowlingEconomy(8.0)
                        .playerOfMatchAwards(19)
                        .build(),

                // 3. MS Dhoni
                Player.builder()
                        .name("MS Dhoni")
                        .team("Chennai Super Kings")
                        .role("Wicket-keeper")
                        .nationality("Indian")
                        .battingStyle("Right-hand bat")
                        .bowlingStyle("None")
                        .age(44)
                        .jerseyNumber(7)
                        .basePrice(12.0)
                        .description("Legendary captain cool, famous finisher, and world-class wicketkeeper-batsman.")
                        .isCapped(true)
                        .countryFlagCode("IN")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(260)
                        .totalRuns(5243)
                        .totalBallsFaced(3820)
                        .foursCount(360)
                        .sixesCount(252)
                        .battingAverage(39.1)
                        .battingStrikeRate(137.2)
                        .oversBowled(0.0)
                        .runsConceded(0)
                        .wicketsTaken(0)
                        .bowlingEconomy(0.0)
                        .playerOfMatchAwards(16)
                        .build(),

                // 4. Ravindra Jadeja
                Player.builder()
                        .name("Ravindra Jadeja")
                        .team("Chennai Super Kings")
                        .role("All-Rounder")
                        .nationality("Indian")
                        .battingStyle("Left-hand bat")
                        .bowlingStyle("Left-arm orthodox")
                        .age(37)
                        .jerseyNumber(8)
                        .basePrice(16.0)
                        .description("Dynamic three-dimensional player with exceptional fielding, tight spin bowling, and power hitting.")
                        .isCapped(true)
                        .countryFlagCode("IN")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(235)
                        .totalRuns(2890)
                        .totalBallsFaced(2250)
                        .foursCount(198)
                        .sixesCount(105)
                        .battingAverage(26.2)
                        .battingStrikeRate(128.4)
                        .oversBowled(580.0)
                        .runsConceded(4430)
                        .wicketsTaken(160)
                        .bowlingEconomy(7.6)
                        .playerOfMatchAwards(14)
                        .build(),

                // 5. Jasprit Bumrah
                Player.builder()
                        .name("Jasprit Bumrah")
                        .team("Mumbai Indians")
                        .role("Bowler")
                        .nationality("Indian")
                        .battingStyle("Right-hand bat")
                        .bowlingStyle("Right-arm fast")
                        .age(32)
                        .jerseyNumber(93)
                        .basePrice(18.0)
                        .description("Master of yorkers, widely regarded as one of the best death bowlers in cricket history.")
                        .isCapped(true)
                        .countryFlagCode("IN")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(130)
                        .totalRuns(150)
                        .totalBallsFaced(120)
                        .foursCount(10)
                        .sixesCount(2)
                        .battingAverage(7.5)
                        .battingStrikeRate(125.0)
                        .oversBowled(490.0)
                        .runsConceded(3580)
                        .wicketsTaken(165)
                        .bowlingEconomy(7.3)
                        .playerOfMatchAwards(10)
                        .build(),

                // 6. Pat Cummins
                Player.builder()
                        .name("Pat Cummins")
                        .team("Sunrisers Hyderabad")
                        .role("Bowler")
                        .nationality("Australian")
                        .battingStyle("Right-hand bat")
                        .bowlingStyle("Right-arm fast")
                        .age(33)
                        .jerseyNumber(30)
                        .basePrice(20.5)
                        .description("World cup winning Australian captain, known for speed, consistency and handy lower-order hitting.")
                        .isCapped(true)
                        .countryFlagCode("AU")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(50)
                        .totalRuns(420)
                        .totalBallsFaced(280)
                        .foursCount(30)
                        .sixesCount(22)
                        .battingAverage(15.0)
                        .battingStrikeRate(150.0)
                        .oversBowled(180.0)
                        .runsConceded(1530)
                        .wicketsTaken(55)
                        .bowlingEconomy(8.5)
                        .playerOfMatchAwards(4)
                        .build(),

                // 7. Sunil Narine
                Player.builder()
                        .name("Sunil Narine")
                        .team("Kolkata Knight Riders")
                        .role("All-Rounder")
                        .nationality("West Indian")
                        .battingStyle("Left-hand bat")
                        .bowlingStyle("Right-arm offbreak")
                        .age(38)
                        .jerseyNumber(74)
                        .basePrice(12.0)
                        .description("Mystery spinner and destructive pinch-hitting opening batsman for KKR.")
                        .isCapped(true)
                        .countryFlagCode("JM")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(170)
                        .totalRuns(1450)
                        .totalBallsFaced(920)
                        .foursCount(150)
                        .sixesCount(85)
                        .battingAverage(15.7)
                        .battingStrikeRate(157.6)
                        .oversBowled(650.0)
                        .runsConceded(4320)
                        .wicketsTaken(172)
                        .bowlingEconomy(6.6)
                        .playerOfMatchAwards(15)
                        .build(),

                // 8. Suryakumar Yadav
                Player.builder()
                        .name("Suryakumar Yadav")
                        .team("Mumbai Indians")
                        .role("Batsman")
                        .nationality("Indian")
                        .battingStyle("Right-hand bat")
                        .bowlingStyle("None")
                        .age(35)
                        .jerseyNumber(63)
                        .basePrice(15.0)
                        .description("India's premier 360-degree T20 specialist, possessing unique wrist work and boundary-hitting ranges.")
                        .isCapped(true)
                        .countryFlagCode("IN")
                        .imageUrl("https://images.unsplash.com/photo-1540747737956-3787257ad71c?w=150&h=150&fit=crop")
                        .totalMatches(145)
                        .totalRuns(3508)
                        .totalBallsFaced(2450)
                        .foursCount(360)
                        .sixesCount(120)
                        .battingAverage(32.4)
                        .battingStrikeRate(143.1)
                        .oversBowled(0.0)
                        .runsConceded(0)
                        .wicketsTaken(0)
                        .bowlingEconomy(0.0)
                        .playerOfMatchAwards(12)
                        .build()
            );
            playerRepository.saveAll(players);
            System.out.println(">>> SEEDER: Seeded initial IPL Player profiles.");
        }
    }

    private void seedPointsTable() {
        if (pointsTableRepository.count() == 0) {
            List<PointsTable> table = Arrays.asList(
                    PointsTable.builder().teamName("Chennai Super Kings").played(10).won(7).lost(3).points(14).build(),
                    PointsTable.builder().teamName("Mumbai Indians").played(10).won(6).lost(4).points(12).build(),
                    PointsTable.builder().teamName("Kolkata Knight Riders").played(10).won(6).lost(4).points(12).build(),
                    PointsTable.builder().teamName("Royal Challengers Bengaluru").played(10).won(4).lost(6).points(8).build(),
                    PointsTable.builder().teamName("Sunrisers Hyderabad").played(10).won(5).lost(5).points(10).build()
            );
            pointsTableRepository.saveAll(table);
            System.out.println(">>> SEEDER: Seeded initial Points Table records.");
        }
    }

    private void seedScheduledMatches() {
        if (scheduledMatchRepository.count() == 0) {
            List<ScheduledMatch> matches = Arrays.asList(
                    ScheduledMatch.builder()
                            .teamA("Chennai Super Kings")
                            .teamB("Mumbai Indians")
                            .matchDate("2026-08-01")
                            .status("SCHEDULED")
                            .result("TBD")
                            .build(),
                    ScheduledMatch.builder()
                            .teamA("Royal Challengers Bengaluru")
                            .teamB("Kolkata Knight Riders")
                            .matchDate("2026-08-02")
                            .status("SCHEDULED")
                            .result("TBD")
                            .build(),
                    ScheduledMatch.builder()
                            .teamA("Sunrisers Hyderabad")
                            .teamB("Chennai Super Kings")
                            .matchDate("2026-08-05")
                            .status("SCHEDULED")
                            .result("TBD")
                            .build()
            );
            scheduledMatchRepository.saveAll(matches);
            System.out.println(">>> SEEDER: Seeded initial Match schedules.");
        }
    }
}
