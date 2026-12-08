package com.eventxpress.service;

import com.eventxpress.dto.Phase4Dtos;
import com.eventxpress.exception.ApiException;
import com.eventxpress.model.Event;
import com.eventxpress.model.Review;
import com.eventxpress.model.User;
import com.eventxpress.repository.EventRepository;
import com.eventxpress.repository.ReviewRepository;
import com.eventxpress.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, EventRepository eventRepository,
                         UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.ReviewDto> listForEvent(Long eventId) {
        return reviewRepository.findByEventIdWithDetails(eventId).stream()
                .map(DtoMapper::toReviewDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.ReviewDto> listForUser(Long userId) {
        return reviewRepository.findByUserIdWithDetails(userId).stream()
                .map(DtoMapper::toReviewDto)
                .toList();
    }

    @Transactional
    public Phase4Dtos.ReviewDto addReview(Long userId, Long eventId, Phase4Dtos.ReviewRequest req) {
        if (reviewRepository.existsByUserIdAndEventId(userId, eventId)) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already submitted a review for this event.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));

        Review review = new Review();
        review.setUser(user);
        review.setEvent(event);
        review.setRating(req.rating());
        review.setComment(req.comment().trim());
        Review saved = reviewRepository.save(review);
        return DtoMapper.toReviewDto(saved);
    }
}
