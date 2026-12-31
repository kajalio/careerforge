package com.careerforge.resume;

import com.careerforge.security.CurrentUser;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {
    private final ResumeRepository resumes;
    private final CurrentUser currentUser;

    public ResumeController(ResumeRepository resumes, CurrentUser currentUser) {
        this.resumes=resumes; this.currentUser=currentUser;
    }

    public record ResumeDto(Long id,String fileName,String contentType,long fileSize,java.time.Instant uploadedAt) {}

    @GetMapping
    public List<ResumeDto> all(Authentication authentication) {
        return resumes.findByUserOrderByUploadedAtDesc(currentUser.get(authentication)).stream()
                .map(r -> new ResumeDto(r.getId(),r.getFileName(),r.getContentType(),r.getFileSize(),r.getUploadedAt()))
                .toList();
    }

    @PostMapping(consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResumeDto upload(@RequestParam("file") MultipartFile file, Authentication authentication) throws IOException {
        if(file.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Resume file is empty");
        if(file.getSize()>10*1024*1024) throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,"Resume exceeds 10 MB");
        String extracted;
        try(PDDocument document=Loader.loadPDF(file.getBytes())) {
            extracted=new PDFTextStripper().getText(document);
        }
        var resume=new Resume();
        resume.setUser(currentUser.get(authentication)); resume.setFileName(file.getOriginalFilename());
        resume.setContentType(file.getContentType()); resume.setFileSize(file.getSize());
        resume.setExtractedText(extracted);
        resume=resumes.save(resume);
        return new ResumeDto(resume.getId(),resume.getFileName(),resume.getContentType(),resume.getFileSize(),resume.getUploadedAt());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication authentication) {
        var user=currentUser.get(authentication);
        var resume=resumes.findById(id)
                .filter(r -> r.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Resume not found"));
        resumes.delete(resume);
    }
}
