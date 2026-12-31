package com.careerforge.application;

import com.careerforge.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUserOrderByUpdatedAtDesc(User user);
    Optional<JobApplication> findByIdAndUser(Long id, User user);
}
