package com.careerforge.resume;

import com.careerforge.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResumeRepository extends JpaRepository<Resume,Long> {
    List<Resume> findByUserOrderByUploadedAtDesc(User user);
}
