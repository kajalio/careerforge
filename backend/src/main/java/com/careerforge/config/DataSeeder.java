package com.careerforge.config;

import com.careerforge.application.*;
import com.careerforge.user.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.LocalDate;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seed(UserRepository users, ApplicationRepository applications, PasswordEncoder encoder) {
        return args -> {
            if (users.findByEmail("demo@careerforge.app").isPresent()) return;
            var user = new User();
            user.setName("Alex Morgan");
            user.setEmail("demo@careerforge.app");
            user.setPassword(encoder.encode("password"));
            user.setHeadline("Software Engineering Intern");
            user.setSkills("Java, Spring Boot, React, SQL");
            users.save(user);

            seed(applications,user,"Google","Software Engineer Intern","Mountain View, CA","$12k/mo",
                    ApplicationStatus.INTERVIEW,LocalDate.now().plusDays(3));
            seed(applications,user,"Microsoft","Backend Engineering Intern","Seattle, WA","$11k/mo",
                    ApplicationStatus.APPLIED,LocalDate.now().plusDays(8));
            seed(applications,user,"Amazon","SDE Intern","Hyderabad, India","$8k/mo",
                    ApplicationStatus.ASSESSMENT,LocalDate.now().plusDays(5));
            seed(applications,user,"Stripe","Software Engineering Intern","Remote","$14k/mo",
                    ApplicationStatus.WISHLIST,LocalDate.now().plusDays(12));
            seed(applications,user,"Atlassian","Graduate Engineer","Sydney, AU","$95k",
                    ApplicationStatus.OFFER,LocalDate.now().minusDays(2));
            seed(applications,user,"Meta","Data Engineering Intern","London, UK","$10k/mo",
                    ApplicationStatus.REJECTED,LocalDate.now().minusDays(7));
        };
    }
    private void seed(ApplicationRepository repository, com.careerforge.user.User user, String company,
                      String role, String location, String salary, ApplicationStatus status, LocalDate deadline) {
        var app=new JobApplication();
        app.setUser(user); app.setCompany(company); app.setRole(role); app.setLocation(location);
        app.setSalary(salary); app.setStatus(status); app.setDeadline(deadline);
        app.setAppliedAt(LocalDate.now().minusDays(10));
        app.setDescription("Build reliable, scalable systems using Java, Spring Boot, REST APIs, SQL, React and cloud technologies.");
        app.setNotes("Prepare technical questions and follow up with the recruiter.");
        repository.save(app);
    }
}
