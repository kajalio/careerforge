package com.careerforge.interview;

import com.careerforge.application.JobApplication;
import com.careerforge.user.User;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Table(name="interviews")
public class Interview {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional=false) private User user;
    @ManyToOne private JobApplication application;
    private String title;
    private String type;
    private LocalDateTime scheduledAt;
    @Column(length=5000) private String notes;
    private String status = "UPCOMING";
    @Column(length=5000)
    private String feedback;
    private Integer confidenceScore;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id=id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user=user; }
    public JobApplication getApplication() { return application; }
    public void setApplication(JobApplication application) { this.application=application; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title=title; }
    public String getType() { return type; }
    public void setType(String type) { this.type=type; }
    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(LocalDateTime scheduledAt) { this.scheduledAt=scheduledAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes=notes; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status=status; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback=feedback; }
    public Integer getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Integer confidenceScore) { this.confidenceScore=confidenceScore; }
}
