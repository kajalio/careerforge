package com.careerforge.auth;

import com.careerforge.security.JwtService;
import com.careerforge.user.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
    }

    public record RegisterRequest(@NotBlank String name, @Email @NotBlank String email, @Size(min=6) String password) {}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    public record AuthResponse(String token, UserDto user) {}
    public record UserDto(Long id, String name, String email, String headline, String skills) {}

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        if (users.findByEmail(request.email().toLowerCase()).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        var user = new User();
        user.setName(request.name());
        user.setEmail(request.email().toLowerCase());
        user.setPassword(encoder.encode(request.password()));
        user.setHeadline("Aspiring professional");
        user.setSkills("Java, React, SQL");
        users.save(user);
        return new AuthResponse(jwt.generateToken(user.getEmail()), dto(user));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        var user = users.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (!encoder.matches(request.password(), user.getPassword()))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        return new AuthResponse(jwt.generateToken(user.getEmail()), dto(user));
    }

    @GetMapping("/me")
    public UserDto me(org.springframework.security.core.Authentication authentication) {
        return dto(users.findByEmail(authentication.getName()).orElseThrow());
    }

    public record ProfileRequest(String name, String headline, String skills) {}

    @PutMapping("/me")
    public UserDto updateMe(@RequestBody ProfileRequest request,
                            org.springframework.security.core.Authentication authentication) {
        var user = users.findByEmail(authentication.getName()).orElseThrow();
        if (request.name() != null && !request.name().isBlank()) user.setName(request.name());
        if (request.headline() != null) user.setHeadline(request.headline());
        if (request.skills() != null) user.setSkills(request.skills());
        return dto(users.save(user));
    }

    private UserDto dto(User u) { return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getHeadline(), u.getSkills()); }
}
