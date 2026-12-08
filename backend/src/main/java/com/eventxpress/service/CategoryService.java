package com.eventxpress.service;

import com.eventxpress.dto.Phase4Dtos;
import com.eventxpress.exception.ApiException;
import com.eventxpress.model.Category;
import com.eventxpress.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.CategoryDto> listActive() {
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(DtoMapper::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.CategoryDto> listAll() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(DtoMapper::toCategoryDto)
                .toList();
    }

    @Transactional
    public Phase4Dtos.CategoryDto create(Phase4Dtos.CategoryRequest req) {
        String code = req.code().trim().toUpperCase();
        if (categoryRepository.existsByCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Category code '" + code + "' already exists.");
        }
        Category c = new Category(
                code,
                req.name().trim(),
                req.description() == null ? null : req.description().trim(),
                req.pricingNote() == null ? null : req.pricingNote().trim());
        c.setActive(req.active());
        return DtoMapper.toCategoryDto(categoryRepository.save(c));
    }

    @Transactional
    public Phase4Dtos.CategoryDto update(Long id, Phase4Dtos.CategoryRequest req) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found."));
        c.setCode(req.code().trim().toUpperCase());
        c.setName(req.name().trim());
        c.setDescription(req.description() == null ? null : req.description().trim());
        c.setPricingNote(req.pricingNote() == null ? null : req.pricingNote().trim());
        c.setActive(req.active());
        return DtoMapper.toCategoryDto(categoryRepository.save(c));
    }
}
