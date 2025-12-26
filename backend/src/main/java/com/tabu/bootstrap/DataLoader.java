package com.tabu.bootstrap;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tabu.model.Card;
import com.tabu.model.Difficulty;
import com.tabu.model.Settings;
import com.tabu.model.Theme;
import com.tabu.repository.CardRepository;
import com.tabu.repository.SettingsRepository;
import com.tabu.repository.ThemeRepository;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataLoader {
	private final CardRepository cardRepository;
	private final ThemeRepository themeRepository;
	private final SettingsRepository settingsRepository;
	private final ObjectMapper mapper = new ObjectMapper();

	public DataLoader(CardRepository cardRepository, ThemeRepository themeRepository, SettingsRepository settingsRepository) {
		this.cardRepository = cardRepository;
		this.themeRepository = themeRepository;
		this.settingsRepository = settingsRepository;
	}

	@PostConstruct
	@Transactional
	public void init() {
		if (settingsRepository.findById(1L).isEmpty()) {
			settingsRepository.save(new Settings());
		}
		if (!themeRepository.existsByName("General")) {
			themeRepository.save(new Theme("General"));
		}
		if (cardRepository.count() == 0) {
			loadCardsFromJson();
		}
		// Ensure themes table contains all themes referenced by cards
		syncThemesFromCards();
	}

	private void loadCardsFromJson() {
		try (InputStream is = new ClassPathResource("cards.json").getInputStream()) {
			JsonNode root = mapper.readTree(is);
			List<Card> toSave = new ArrayList<>();
			java.util.Set<String> themeNames = new java.util.HashSet<>();
			for (JsonNode node : root) {
				Card c = new Card();
				c.setDifficulty(Difficulty.valueOf(node.get("difficulty").asText()));
				String theme = node.get("theme").asText();
				c.setTheme(theme);
				themeNames.add(theme);
				JsonNode en = node.get("en");
				JsonNode tr = node.get("tr");
				c.setTargetEn(en.get("target").asText());
				c.setTargetTr(tr.get("target").asText());
				List<String> tabooEn = mapper.convertValue(en.get("taboo"), new TypeReference<List<String>>() {});
				List<String> tabooTr = mapper.convertValue(tr.get("taboo"), new TypeReference<List<String>>() {});
				c.setTabooEn(tabooEn);
				c.setTabooTr(tabooTr);
				toSave.add(c);
			}
			cardRepository.saveAll(toSave);
			// ensure themes table has entries for all themes found in cards
			for (String t : themeNames) {
				if (!themeRepository.existsByName(t)) {
					themeRepository.save(new Theme(t));
				}
			}
		} catch (IOException e) {
			throw new RuntimeException("Failed to load cards.json", e);
		}
	}

	private void syncThemesFromCards() {
		List<Card> allCards = cardRepository.findAll();
		java.util.Set<String> names = new java.util.HashSet<>();
		for (Card c : allCards) {
			if (c.getTheme() != null && !c.getTheme().isBlank()) {
				names.add(c.getTheme().trim());
			}
		}
		for (String name : names) {
			if (!themeRepository.existsByName(name)) {
				themeRepository.save(new Theme(name));
			}
		}
	}
}


