package com.csit321g6.gilaspilipinas.controller;

import com.csit321g6.gilaspilipinas.dto.MaterialRequest;
import com.csit321g6.gilaspilipinas.dto.MaterialResponse;
import com.csit321g6.gilaspilipinas.service.MaterialService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
public class MaterialController {

    private final MaterialService materialService;

    public MaterialController(MaterialService materialService) {
        this.materialService = materialService;
    }

    @PostMapping
    public ResponseEntity<MaterialResponse> add(@Valid @RequestBody MaterialRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(materialService.addMaterial(request));
    }

    @GetMapping("/lesson/{lessonId}")
    public List<MaterialResponse> getByLesson(@PathVariable Long lessonId) {
        return materialService.getByLesson(lessonId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        materialService.deleteMaterial(id);
        return ResponseEntity.noContent().build();
    }
}
