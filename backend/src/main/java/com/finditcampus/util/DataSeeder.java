package com.finditcampus.util;

import com.finditcampus.model.Location;
import com.finditcampus.model.User;
import com.finditcampus.repository.LocationRepository;
import com.finditcampus.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds the database with realistic demo data on startup if the DB is empty.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final LocationRepository locationRepository;
    private final com.finditcampus.repository.ItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping seed.");
            
            // Fix Ananya's helped return count
            userRepository.findByEmail("ananya@finditcampus.edu").ifPresent(ananya -> {
                List<com.finditcampus.model.Item> items = itemRepository.findByResolvedWithUserId(ananya.getId());
                if (!items.isEmpty()) {
                    for (com.finditcampus.model.Item item : items) {
                        item.setResolvedWithUserId(null);
                        item.setStatus(com.finditcampus.model.Item.ItemStatus.ACTIVE);
                        itemRepository.save(item);
                        log.info("Decremented helped return for Ananya");
                    }
                }
            });

            // Cleanup any test items
            List<com.finditcampus.model.Item> systemItems = itemRepository.findAll().stream()
                    .filter(i -> i.getTitle() != null && i.getTitle().contains("System Generated"))
                    .toList();
            if (!systemItems.isEmpty()) {
                itemRepository.deleteAll(systemItems);
                log.info("Cleaned up {} system generated test items", systemItems.size());
            }

            // Ensure Subash's actual returned items count towards his helped return
            userRepository.findByEmail("subash@finditcampus.edu").ifPresent(subash -> {
                List<com.finditcampus.model.Item> items = itemRepository.findAll().stream()
                        .filter(i -> i.getType() == com.finditcampus.model.Item.ItemType.FOUND)
                        .filter(i -> subash.getId().equals(i.getReporterId()))
                        .filter(i -> !i.getTitle().contains("System Generated"))
                        .toList();
                
                int count = 0;
                for (com.finditcampus.model.Item item : items) {
                    item.setStatus(com.finditcampus.model.Item.ItemStatus.RETURNED);
                    item.setResolvedWithUserId(subash.getId());
                    itemRepository.save(item);
                    count++;
                    log.info("Fixed actual returned item for Subash: {}", item.getTitle());
                    if (count >= 3) break;
                }
            });

            
            return;
        }
        
        log.info("Seeding database with demo data...");
        seedLocations();
        seedUsers();
        log.info("Seed complete.");
    }

    private void seedLocations() {
        Location library = locationRepository.save(Location.builder()
                .name("Library").description("Central campus library").active(true).build());
        Location mainBlock = locationRepository.save(Location.builder()
                .name("Main Block").description("Main academic block").active(true).build());
        Location canteen = locationRepository.save(Location.builder()
                .name("Canteen").description("Main canteen and food court").active(true).build());
        Location parking = locationRepository.save(Location.builder()
                .name("Parking").description("Campus parking area").active(true).build());
        Location hostel = locationRepository.save(Location.builder()
                .name("Hostel").description("Student hostel block").active(true).build());
        Location auditorium = locationRepository.save(Location.builder()
                .name("Auditorium").description("Main auditorium").active(true).build());
        Location labBlock = locationRepository.save(Location.builder()
                .name("Lab Block").description("Computer and science labs").active(true).build());
        Location sportsGround = locationRepository.save(Location.builder()
                .name("Sports Ground").description("Outdoor sports area").active(true).build());

        // Set nearby relationships
        library.setNearbyLocationIds(List.of(mainBlock.getId(), canteen.getId()));
        locationRepository.save(library);

        mainBlock.setNearbyLocationIds(List.of(library.getId(), labBlock.getId(), auditorium.getId()));
        locationRepository.save(mainBlock);

        canteen.setNearbyLocationIds(List.of(library.getId(), hostel.getId()));
        locationRepository.save(canteen);

        parking.setNearbyLocationIds(List.of(hostel.getId(), sportsGround.getId()));
        locationRepository.save(parking);

        hostel.setNearbyLocationIds(List.of(parking.getId(), canteen.getId()));
        locationRepository.save(hostel);

        auditorium.setNearbyLocationIds(List.of(mainBlock.getId()));
        locationRepository.save(auditorium);

        labBlock.setNearbyLocationIds(List.of(mainBlock.getId()));
        locationRepository.save(labBlock);

        sportsGround.setNearbyLocationIds(List.of(parking.getId()));
        locationRepository.save(sportsGround);

        log.info("Seeded 8 campus locations");
    }

    private void seedUsers() {
        // Admin user
        userRepository.save(User.builder()
                .name("Admin")
                .email("admin@finditcampus.edu")
                .passwordHash(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN)
                .department("Administration")
                .build());

        // Student users
        userRepository.save(User.builder()
                .name("Subash Regmi")
                .email("subash@finditcampus.edu")
                .passwordHash(passwordEncoder.encode("password123"))
                .role(User.Role.STUDENT)
                .department("Computer Science")
                .studentId("CS2024001")
                .build());

        userRepository.save(User.builder()
                .name("Ananya Sharma")
                .email("ananya@finditcampus.edu")
                .passwordHash(passwordEncoder.encode("password123"))
                .role(User.Role.STUDENT)
                .department("Electronics")
                .studentId("EC2024042")
                .build());

        userRepository.save(User.builder()
                .name("Rohan Mehta")
                .email("rohan@finditcampus.edu")
                .passwordHash(passwordEncoder.encode("password123"))
                .role(User.Role.STUDENT)
                .department("Mechanical Engineering")
                .studentId("ME2024019")
                .build());

        userRepository.save(User.builder()
                .name("Priya Nair")
                .email("priya@finditcampus.edu")
                .passwordHash(passwordEncoder.encode("password123"))
                .role(User.Role.STUDENT)
                .department("Information Technology")
                .studentId("IT2024055")
                .build());

        log.info("Seeded 5 users (1 admin + 4 students)");
    }
}
