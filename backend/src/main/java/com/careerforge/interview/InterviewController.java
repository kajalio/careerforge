package com.careerforge.interview;

import com.careerforge.application.ApplicationRepository;
import com.careerforge.security.CurrentUser;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {
    private final InterviewRepository interviews;
    private final ApplicationRepository applications;
    private final CurrentUser currentUser;
    public InterviewController(InterviewRepository interviews, ApplicationRepository applications, CurrentUser currentUser) {
        this.interviews=interviews; this.applications=applications; this.currentUser=currentUser;
    }
    public record Request(String title, String type, LocalDateTime scheduledAt, String notes, Long applicationId,
                          String status, String feedback, Integer confidenceScore) {}

    @GetMapping
    public List<Interview> all(Authentication authentication) {
        return interviews.findByUserOrderByScheduledAtAsc(currentUser.get(authentication));
    }
    @PostMapping
    public Interview create(@RequestBody Request r, Authentication authentication) {
        var user=currentUser.get(authentication);
        var interview=new Interview();
        interview.setUser(user); interview.setTitle(r.title()); interview.setType(r.type());
        interview.setScheduledAt(r.scheduledAt()); interview.setNotes(r.notes());
        if(r.status()!=null) interview.setStatus(r.status());
        interview.setFeedback(r.feedback());
        interview.setConfidenceScore(r.confidenceScore());
        if(r.applicationId()!=null) interview.setApplication(applications.findByIdAndUser(r.applicationId(),user).orElse(null));
        return interviews.save(interview);
    }

    @PutMapping("/{id}")
    public Interview update(@PathVariable Long id, @RequestBody Request r, Authentication authentication) {
        var user=currentUser.get(authentication);
        var interview=interviews.findById(id)
                .filter(item -> item.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Interview not found"));
        if(r.title()!=null) interview.setTitle(r.title());
        if(r.type()!=null) interview.setType(r.type());
        if(r.scheduledAt()!=null) interview.setScheduledAt(r.scheduledAt());
        if(r.notes()!=null) interview.setNotes(r.notes());
        if(r.status()!=null) interview.setStatus(r.status());
        if(r.feedback()!=null) interview.setFeedback(r.feedback());
        if(r.confidenceScore()!=null) interview.setConfidenceScore(r.confidenceScore());
        if(r.applicationId()!=null) interview.setApplication(applications.findByIdAndUser(r.applicationId(),user).orElse(null));
        return interviews.save(interview);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication authentication) {
        var user=currentUser.get(authentication);
        var interview=interviews.findById(id)
                .filter(item -> item.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Interview not found"));
        interviews.delete(interview);
    }
}
