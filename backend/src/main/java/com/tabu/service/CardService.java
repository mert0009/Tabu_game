package com.tabu.service;

import com.tabu.model.Card;
import com.tabu.model.Difficulty;
import com.tabu.repository.CardRepository;
import java.security.SecureRandom;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CardService {
	private final CardRepository cardRepository;
	private final Random random = new SecureRandom();

	public CardService(CardRepository cardRepository) {
		this.cardRepository = cardRepository;
	}

	public List<Card> list(Difficulty difficulty, String theme, int limit) {
		return cardRepository.findFiltered(difficulty, theme, PageRequest.of(0, Math.max(limit, 1)));
	}

	public Optional<Card> randomCard(Difficulty difficulty, String theme) {
		List<Card> all = cardRepository.findFiltered(difficulty, theme, PageRequest.of(0, 1000));
		if (all.isEmpty()) return Optional.empty();
		return Optional.of(all.get(random.nextInt(all.size())));
	}

	@Transactional
	public Card create(Card card) {
		return cardRepository.save(card);
	}

	@Transactional
	public List<Card> bulkCreate(List<Card> cards) {
		if (cards == null || cards.isEmpty()) return Collections.emptyList();
		return cardRepository.saveAll(cards);
	}
}


