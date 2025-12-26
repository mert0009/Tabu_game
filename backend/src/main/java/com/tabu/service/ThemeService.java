package com.tabu.service;

import com.tabu.model.Card;
import com.tabu.model.Theme;
import com.tabu.repository.CardRepository;
import com.tabu.repository.ThemeRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ThemeService {
	private final ThemeRepository themeRepository;
	private final CardRepository cardRepository;

	public ThemeService(ThemeRepository themeRepository, CardRepository cardRepository) {
		this.themeRepository = themeRepository;
		this.cardRepository = cardRepository;
	}

	public List<Theme> list() {
		return themeRepository.findAll();
	}

	@Transactional
	public Theme create(String name) {
		if (themeRepository.existsByName(name)) {
			return themeRepository.findByName(name).orElseGet(() -> themeRepository.save(new Theme(name)));
		}
		return themeRepository.save(new Theme(name));
	}

	public Optional<Theme> get(Long id) {
		return themeRepository.findById(id);
	}

	@Transactional
	public Optional<Theme> update(Long id, String name) {
		return themeRepository.findById(id).map(existing -> {
			existing.setName(name);
			return themeRepository.save(existing);
		});
	}

	@Transactional
	public void delete(Long id) {
		themeRepository.deleteById(id);
	}

	@Transactional
	public int syncFromCards() {
		List<Card> cards = cardRepository.findAll();
		Set<String> names = new HashSet<>();
		for (Card c : cards) {
			if (c.getTheme() != null && !c.getTheme().isBlank()) {
				names.add(c.getTheme().trim());
			}
		}
		int created = 0;
		for (String name : names) {
			if (!themeRepository.existsByName(name)) {
				themeRepository.save(new Theme(name));
				created++;
			}
		}
		return created;
	}
}


