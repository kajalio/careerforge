package com.careerforge.interview;
import com.careerforge.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface InterviewRepository extends JpaRepository<Interview,Long> {
    List<Interview> findByUserOrderByScheduledAtAsc(User user);
}
