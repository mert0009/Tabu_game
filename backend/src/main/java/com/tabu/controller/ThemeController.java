package com.tabu.controller;

import com.tabu.model.Theme;
import com.tabu.service.ThemeService;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.HashMap;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/themes")
public class ThemeController {
	private final ThemeService themeService;

	public ThemeController(ThemeService themeService) {
		this.themeService = themeService;
	}

	@GetMapping
	public List<Theme> list() {
		return themeService.list();
	}

	@PostMapping
	public Theme create(@RequestBody Map<String, String> payload) {
		String name = payload.getOrDefault("name", "").trim();
		return themeService.create(name);
	}

	@PutMapping("/{id}")
	public ResponseEntity<Theme> update(@PathVariable Long id, @RequestBody Map<String, String> payload) {
		String name = payload.getOrDefault("name", "").trim();
		Optional<Theme> updated = themeService.update(id, name);
		return updated.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		themeService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/sync")
	public Map<String, Object> sync() {
		int created = themeService.syncFromCards();
		Map<String, Object> resp = new HashMap<>();
		resp.put("created", created);
		resp.put("total", themeService.list().size());
		return resp;
	}
}


