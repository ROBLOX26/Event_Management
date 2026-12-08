package com.eventxpress.service;

import com.eventxpress.dto.Phase4Dtos;
import com.eventxpress.model.ContactMessage;
import com.eventxpress.repository.ContactMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContactService {

    private final ContactMessageRepository contactMessageRepository;

    public ContactService(ContactMessageRepository contactMessageRepository) {
        this.contactMessageRepository = contactMessageRepository;
    }

    @Transactional
    public Phase4Dtos.ContactDto submit(Phase4Dtos.ContactRequest req) {
        ContactMessage msg = new ContactMessage();
        msg.setFullName(req.fullName().trim());
        msg.setEmail(req.email().trim().toLowerCase());
        msg.setSubject(req.subject().trim());
        msg.setMessage(req.message().trim());
        msg.setStatus(ContactMessage.MessageStatus.NEW);
        return DtoMapper.toContactDto(contactMessageRepository.save(msg));
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.ContactDto> listAll() {
        return contactMessageRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(DtoMapper::toContactDto)
                .toList();
    }
}
