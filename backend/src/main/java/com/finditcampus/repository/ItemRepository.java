package com.finditcampus.repository;

import com.finditcampus.model.Item;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItemRepository extends MongoRepository<Item, String> {

    Page<Item> findByReporterId(String reporterId, Pageable pageable);

    Page<Item> findByTypeAndStatus(Item.ItemType type, Item.ItemStatus status, Pageable pageable);

    List<Item> findByTypeAndStatus(Item.ItemType type, Item.ItemStatus status);

    List<Item> findByCategoryAndTypeAndStatus(String category, Item.ItemType type, Item.ItemStatus status);

    @Query("{ 'type': ?0, 'status': ?1, 'category': ?2, 'locationId': ?3 }")
    List<Item> findCandidateMatches(Item.ItemType type, Item.ItemStatus status, String category, String locationId);

    @Query("{ '$or': [ { 'title': { '$regex': ?0, '$options': 'i' } }, { 'description': { '$regex': ?0, '$options': 'i' } } ] }")
    Page<Item> searchByText(String query, Pageable pageable);

    Page<Item> findByStatus(Item.ItemStatus status, Pageable pageable);

    long countByType(Item.ItemType type);

    long countByTypeAndStatus(Item.ItemType type, Item.ItemStatus status);

    long countByStatus(Item.ItemStatus status);

    long countByResolvedWithUserId(String resolvedWithUserId);

    List<Item> findByResolvedWithUserId(String resolvedWithUserId);

    long countByTypeAndResolvedWithUserId(Item.ItemType type, String resolvedWithUserId);
}
