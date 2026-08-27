package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.AwardRequest;
import com.hajjtravel.eventmanagement.dto.FeedbackRequest;
import com.hajjtravel.eventmanagement.model.SyaoAward;
import com.hajjtravel.eventmanagement.model.SyaoFeedback;
import com.hajjtravel.eventmanagement.repository.SyaoAwardRepository;
import com.hajjtravel.eventmanagement.repository.SyaoFeedbackRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SyaoService {

    private static final Logger log = LoggerFactory.getLogger(SyaoService.class);

    private final SyaoFeedbackRepository syaoFeedbackRepository;
    private final SyaoAwardRepository syaoAwardRepository;

    public SyaoService(SyaoFeedbackRepository syaoFeedbackRepository,
                       SyaoAwardRepository syaoAwardRepository) {
        this.syaoFeedbackRepository = syaoFeedbackRepository;
        this.syaoAwardRepository = syaoAwardRepository;
    }

    @Transactional
    public SyaoFeedback giveFeedback(Long syaoId, Long adminId, FeedbackRequest request) {
        SyaoFeedback feedback = new SyaoFeedback();
        feedback.setSyaoId(syaoId);
        feedback.setAdminId(adminId);
        feedback.setFeedbackText(request.getFeedbackText());
        feedback.setRating(request.getRating());

        SyaoFeedback saved = syaoFeedbackRepository.save(feedback);
        log.info("Feedback given to SYAO {} by admin {}: rating={}", syaoId, adminId, request.getRating());
        return saved;
    }

    @Transactional
    public SyaoAward giveAward(Long syaoId, Long adminId, AwardRequest request) {
        SyaoAward award = new SyaoAward();
        award.setSyaoId(syaoId);
        award.setAdminId(adminId);
        award.setAwardTitle(request.getAwardTitle());
        award.setAwardDescription(request.getAwardDescription());
        award.setAwardIcon(request.getAwardIcon() != null ? request.getAwardIcon() : "trophy");
        award.setIsVisible(true);

        SyaoAward saved = syaoAwardRepository.save(award);
        log.info("Award given to SYAO {} by admin {}: {}", syaoId, adminId, request.getAwardTitle());
        return saved;
    }

    public List<SyaoFeedback> getFeedbackForSyao(Long syaoId) {
        return syaoFeedbackRepository.findBySyaoIdOrderByCreatedAtDesc(syaoId);
    }

    public List<SyaoAward> getAwardsForSyao(Long syaoId) {
        return syaoAwardRepository.findBySyaoIdOrderByCreatedAtDesc(syaoId);
    }

    public List<SyaoAward> getAllVisibleAwards() {
        return syaoAwardRepository.findByIsVisibleTrueOrderByCreatedAtDesc();
    }

    public Map<String, Object> getSyaoPerformance(Long syaoId) {
        Map<String, Object> performance = new HashMap<>();

        List<SyaoFeedback> feedbacks = syaoFeedbackRepository.findBySyaoIdOrderByCreatedAtDesc(syaoId);
        List<SyaoAward> awards = syaoAwardRepository.findBySyaoIdOrderByCreatedAtDesc(syaoId);

        performance.put("syaoId", syaoId);
        performance.put("totalFeedbacks", feedbacks.size());
        performance.put("totalAwards", awards.size());

        if (!feedbacks.isEmpty()) {
            double avgRating = feedbacks.stream()
                .filter(f -> f.getRating() != null)
                .mapToInt(SyaoFeedback::getRating)
                .average()
                .orElse(0.0);
            performance.put("averageRating", Math.round(avgRating * 100.0) / 100.0);
        } else {
            performance.put("averageRating", 0.0);
        }

        performance.put("recentFeedbacks", feedbacks.size() > 5 ? feedbacks.subList(0, 5) : feedbacks);
        performance.put("recentAwards", awards.size() > 5 ? awards.subList(0, 5) : awards);

        return performance;
    }
}
