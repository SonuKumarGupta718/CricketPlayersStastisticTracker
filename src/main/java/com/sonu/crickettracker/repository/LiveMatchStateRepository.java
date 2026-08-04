package com.sonu.crickettracker.repository;

import com.sonu.crickettracker.model.LiveMatchState;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LiveMatchStateRepository extends MongoRepository<LiveMatchState, String> {
}
