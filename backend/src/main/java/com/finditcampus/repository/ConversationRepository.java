package com.finditcampus.repository;

import com.finditcampus.model.Conversation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends MongoRepository<Conversation, String> {

    @Query("{ 'participants': { '$in': [?0] } }")
    List<Conversation> findByParticipant(String userId);

    @Query("{ 'participants': { '$all': [?0, ?1] }, 'matchId': ?2 }")
    Optional<Conversation> findByParticipantsAndMatchId(String user1, String user2, String matchId);

    List<Conversation> findByMatchId(String matchId);

    List<Conversation> findByItemId(String itemId);
}
