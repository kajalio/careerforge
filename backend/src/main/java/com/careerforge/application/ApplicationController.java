package com.careerforge.application;

import com.careerforge.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationRepository applications;
    private final CurrentUser currentUser;
    private final ApplicationStatusHistoryRepository history;

    public ApplicationController(ApplicationRepository applications, CurrentUser currentUser,
                                  ApplicationStatusHistoryRepository history) {
        this.applications = applications; this.currentUser = currentUser; this.history=history;
    }

    public record ApplicationRequest(@NotBlank String company, @NotBlank String role, String location,
                                     String salary, String jobUrl, String description, String notes,
                                     String recruiter, ApplicationStatus status, LocalDate appliedAt, LocalDate deadline,
                                     LocalDate followUpAt, String source, String resumeVersion) {}

    @GetMapping
    public List<JobApplication> all(Authentication authentication) {
        return applications.findByUserOrderByUpdatedAtDesc(currentUser.get(authentication));
    }

    @GetMapping("/{id}")
    public JobApplication one(@PathVariable Long id, Authentication authentication) {
        var user = currentUser.get(authentication);
        return applications.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
    }

    @PostMapping
    public JobApplication create(@Valid @RequestBody ApplicationRequest request, Authentication authentication) {
        var app = fromRequest(new JobApplication(), request);
        app.setUser(currentUser.get(authentication));
        if (app.getStatus() == null) app.setStatus(ApplicationStatus.WISHLIST);
        app=applications.save(app);
        history.save(new ApplicationStatusHistory(app,app.getStatus()));
        return app;
    }

    @PutMapping("/{id}")
    public JobApplication update(@PathVariable Long id, @Valid @RequestBody ApplicationRequest request,
                                 Authentication authentication) {
        var user = currentUser.get(authentication);
        var app = applications.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        var previous=app.getStatus();
        app=applications.save(fromRequest(app, request));
        if(previous!=app.getStatus()) history.save(new ApplicationStatusHistory(app,app.getStatus()));
        return app;
    }

    @PatchMapping("/{id}/status")
    public JobApplication status(@PathVariable Long id, @RequestBody StatusRequest request, Authentication authentication) {
        var user = currentUser.get(authentication);
        var app = applications.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        app.setStatus(request.status());
        app.setUpdatedAt(java.time.Instant.now());
        app=applications.save(app);
        history.save(new ApplicationStatusHistory(app,app.getStatus()));
        return app;
    }

    public record StatusRequest(ApplicationStatus status) {}

    @GetMapping("/{id}/history")
    public List<ApplicationStatusHistory> timeline(@PathVariable Long id, Authentication authentication) {
        var user=currentUser.get(authentication);
        applications.findByIdAndUser(id,user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Application not found"));
        return history.findByApplicationIdOrderByChangedAtAsc(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id, Authentication authentication) {
        deleteOwned(id,authentication);
    }

    @PostMapping("/{id}/delete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deleteViaPost(@PathVariable Long id, Authentication authentication) {
        deleteOwned(id,authentication);
    }

    private void deleteOwned(Long id, Authentication authentication) {
        var user = currentUser.get(authentication);
        var app = applications.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        history.deleteByApplicationId(id);
        applications.delete(app);
    }

    private JobApplication fromRequest(JobApplication app, ApplicationRequest r) {
        app.setCompany(r.company()); app.setRole(r.role()); app.setLocation(r.location());
        app.setSalary(r.salary()); app.setJobUrl(r.jobUrl()); app.setDescription(r.description());
        app.setNotes(r.notes()); app.setRecruiter(r.recruiter()); app.setAppliedAt(r.appliedAt());
        app.setDeadline(r.deadline());
        app.setFollowUpAt(r.followUpAt()); app.setSource(r.source()); app.setResumeVersion(r.resumeVersion());
        if (r.status() != null) app.setStatus(r.status());
        app.setUpdatedAt(java.time.Instant.now());
        return app;
    }
}
