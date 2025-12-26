package com.tabu.controller;

import com.tabu.repository.CardRepository;
import com.tabu.repository.ThemeRepository;
import java.util.HashMap;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/status")
public class StatusController {
	private final CardRepository cardRepository;
	private final ThemeRepository themeRepository;

	public StatusController(CardRepository cardRepository, ThemeRepository themeRepository) {
		this.cardRepository = cardRepository;
		this.themeRepository = themeRepository;
	}

	@GetMapping
	public Map<String, Object> status() {
		Map<String, Object> m = new HashMap<>();
		m.put("status", "ok");
		m.put("cards", cardRepository.count());
		m.put("themes", themeRepository.count());
		return m;
	}
}


