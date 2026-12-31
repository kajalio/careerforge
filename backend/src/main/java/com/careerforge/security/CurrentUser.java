package com.careerforge.security;

import com.careerforge.user.User;
import com.careerforge.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {
    private final UserRepository users;
    public CurrentUser(UserRepository users) { this.users = users; }
    public User get(Authentication authentication) {
        return users.findByEmail(authentication.getName()).orElseThrow();
    }
}
