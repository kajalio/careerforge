package com.careerforge.application;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="application_status_history")
public class ApplicationStatusHistory {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false) @JoinColumn(name="application_id")
    private JobApplication application;
    @Enumerated(EnumType.STRING)
    @Column(nullable=false)
    private ApplicationStatus status;
    private Instant changedAt=Instant.now();

    public ApplicationStatusHistory() {}
    public ApplicationStatusHistory(JobApplication application, ApplicationStatus status) {
        this.application=application; this.status=status;
    }
    public Long getId() { return id; }
    public JobApplication getApplication() { return application; }
    public ApplicationStatus getStatus() { return status; }
    public Instant getChangedAt() { return changedAt; }
}
