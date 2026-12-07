package com.csit321g6.gilaspilipinas.service;

import com.csit321g6.gilaspilipinas.dto.MaterialRequest;
import com.csit321g6.gilaspilipinas.dto.MaterialResponse;
import java.util.List;

public interface MaterialService {
    MaterialResponse addMaterial(MaterialRequest request);
    List<MaterialResponse> getByLesson(Long lessonId);
    void deleteMaterial(Long materialId);
}
