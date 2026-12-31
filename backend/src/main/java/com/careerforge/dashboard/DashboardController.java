package com.careerforge.dashboard;

import com.careerforge.application.*;
import com.careerforge.security.CurrentUser;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final ApplicationRepository applications;
    private final CurrentUser currentUser;

    public DashboardController(ApplicationRepository applications, CurrentUser currentUser) {
        this.applications = applications; this.currentUser = currentUser;
    }

    @GetMapping
    public Map<String,Object> summary(Authentication authentication) {
        var list = applications.findByUserOrderByUpdatedAtDesc(currentUser.get(authentication));
        long total = list.size();
        long interviews = list.stream().filter(a -> a.getStatus()==ApplicationStatus.INTERVIEW).count();
        long offers = list.stream().filter(a -> a.getStatus()==ApplicationStatus.OFFER).count();
        long rejected = list.stream().filter(a -> a.getStatus()==ApplicationStatus.REJECTED).count();
        long active = list.stream().filter(a -> a.getStatus()!=ApplicationStatus.REJECTED && a.getStatus()!=ApplicationStatus.OFFER).count();
        Map<String,Long> byStatus = Arrays.stream(ApplicationStatus.values()).collect(Collectors.toMap(
                Enum::name, s -> list.stream().filter(a -> a.getStatus()==s).count()));
        var deadlines = list.stream().filter(a -> a.getDeadline()!=null && !a.getDeadline().isBefore(LocalDate.now()))
                .sorted(Comparator.comparing(JobApplication::getDeadline)).limit(5).toList();
        var topCompanies = list.stream().collect(Collectors.groupingBy(JobApplication::getCompany, Collectors.counting()))
                .entrySet().stream().sorted(Map.Entry.<String,Long>comparingByValue().reversed()).limit(5).toList();

        return Map.of(
                "total", total, "interviews", interviews, "offers", offers, "rejections", rejected,
                "active", active, "byStatus", byStatus, "deadlines", deadlines, "topCompanies", topCompanies,
                "applicationToInterviewRate", total == 0 ? 0 : Math.round(interviews * 1000.0 / total) / 10.0
        );
    }
}
