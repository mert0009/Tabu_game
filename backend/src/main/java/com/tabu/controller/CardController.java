package com.tabu.controller;

import com.tabu.model.Card;
import com.tabu.model.Difficulty;
import com.tabu.service.CardService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cards")
public class CardController {
	private final CardService cardService;

	public CardController(CardService cardService) {
		this.cardService = cardService;
	}

	@GetMapping
	public List<Card> list(
		@RequestParam(value = "difficulty", required = false) Difficulty difficulty,
		@RequestParam(value = "theme", required = false) String theme,
		@RequestParam(value = "limit", required = false, defaultValue = "100") int limit
	) {
		return cardService.list(difficulty, theme, limit);
	}

	@GetMapping("/random")
	public ResponseEntity<Card> random(
		@RequestParam(value = "difficulty", required = false) Difficulty difficulty,
		@RequestParam(value = "theme", required = false) String theme
	) {
		Optional<Card> card = cardService.randomCard(difficulty, theme);
		return card.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
	}

	@PostMapping
	public Card create(@Valid @RequestBody Card card) {
		return cardService.create(card);
	}

	@PostMapping("/bulk")
	public List<Card> bulk(@Valid @RequestBody List<Card> cards) {
		return cardService.bulkCreate(cards);
	}
}


