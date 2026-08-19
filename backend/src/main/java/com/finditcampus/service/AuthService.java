package com.finditcampus.service;

import com.finditcampus.dto.AuthDto;
import com.finditcampus.exception.ResourceNotFoundException;
import com.finditcampus.model.Item;
import com.finditcampus.model.User;
import com.finditcampus.repository.UserRepository;
import com.finditcampus.repository.ItemRepository;
import com.finditcampus.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        User user = User.builder()
                .name(request.getName())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.STUDENT)
                .department(request.getDepartment())
                .studentId(request.getStudentId())
                .build();

        User saved = userRepository.save(user);
        String token = jwtUtil.generateToken(saved.getEmail(), saved.getRole().name());

        return new AuthDto.AuthResponse(token, saved.getId(), saved.getName(),
                saved.getEmail(), saved.getRole().name(), saved.getProfileImage());
    }

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", email));

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthDto.AuthResponse(token, user.getId(), user.getName(),
                user.getEmail(), user.getRole().name(), user.getProfileImage());
    }

    public AuthDto.UserResponse getMe(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        AuthDto.UserResponse response = new AuthDto.UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().name());
        response.setProfileImage(user.getProfileImage());
        response.setDepartment(user.getDepartment());
        response.setStudentId(user.getStudentId());
        response.setCreatedAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null);
        response.setReturnedCount(itemRepository.countByTypeAndResolvedWithUserId(Item.ItemType.FOUND, user.getId()));
        return response;
    }
}
