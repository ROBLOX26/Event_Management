package com.eventxpress.service;

import com.eventxpress.dto.Phase4Dtos;
import com.eventxpress.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.PaymentDto> listForUser(Long userId) {
        return paymentRepository.findByUserIdWithDetails(userId).stream()
                .map(DtoMapper::toPaymentDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.PaymentDto> listAll() {
        return paymentRepository.findAllWithDetails().stream()
                .map(DtoMapper::toPaymentDto)
                .toList();
    }
}
