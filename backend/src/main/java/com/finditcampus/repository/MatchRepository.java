package com.finditcampus.repository;

import com.finditcampus.model.Match;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MatchRepository extends MongoRepository<Match, String> {

    List<Match> findByLostItemId(String lostItemId);

    List<Match> findByFoundItemId(String foundItemId);

    Optional<Match> findByLostItemIdAndFoundItemId(String lostItemId, String foundItemId);

    List<Match> findByLostItemIdOrFoundItemId(String lostItemId, String foundItemId);

    List<Match> findByScoreGreaterThanEqualOrderByScoreDesc(int minScore);

    long countByStatus(Match.MatchStatus status);
}
