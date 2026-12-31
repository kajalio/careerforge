package com.careerforge.resume;

import com.careerforge.user.User;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="resumes")
public class Resume {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false) private User user;
    @Column(nullable=false) private String fileName;
    @Column(nullable=false) private String contentType;
    @Column(nullable=false) private long fileSize;
    @Column(length=50000) private String extractedText;
    private Instant uploadedAt=Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id=id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user=user; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName=fileName; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType=contentType; }
    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize=fileSize; }
    public String getExtractedText() { return extractedText; }
    public void setExtractedText(String extractedText) { this.extractedText=extractedText; }
    public Instant getUploadedAt() { return uploadedAt; }
}
