package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.MaterialRequest;
import com.csit321g6.gilaspilipinas.dto.MaterialResponse;
import com.csit321g6.gilaspilipinas.entity.Lesson;
import com.csit321g6.gilaspilipinas.entity.Material;
import com.csit321g6.gilaspilipinas.exception.ResourceNotFoundException;
import com.csit321g6.gilaspilipinas.repository.LessonRepository;
import com.csit321g6.gilaspilipinas.repository.MaterialRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MaterialServiceImpl implements MaterialService {

    private final MaterialRepository materialRepository;
    private final LessonRepository lessonRepository;

    public MaterialServiceImpl(MaterialRepository materialRepository, LessonRepository lessonRepository) {
        this.materialRepository = materialRepository;
        this.lessonRepository = lessonRepository;
    }

    @Override
    @Transactional
    public MaterialResponse addMaterial(MaterialRequest request) {
        Lesson lesson = lessonRepository.findById(request.lessonId())
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));
        Material m = new Material();
        m.setLesson(lesson);
        m.setFileName(request.fileName().trim());
        m.setFileUrl(request.fileUrl().trim());
        m.setFileType(request.fileType().trim().toUpperCase());
        Material saved = materialRepository.save(m);
        return new MaterialResponse(saved.getMaterialId(), lesson.getLessonId(), saved.getFileName(), saved.getFileUrl(), saved.getFileType());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MaterialResponse> getByLesson(Long lessonId) {
        return materialRepository.findByLesson_LessonId(lessonId).stream()
                .map(m -> new MaterialResponse(m.getMaterialId(), lessonId, m.getFileName(), m.getFileUrl(), m.getFileType()))
                .toList();
    }

    @Override
    @Transactional
    public void deleteMaterial(Long materialId) {
        Material m = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found"));
        materialRepository.delete(m);
    }
}
