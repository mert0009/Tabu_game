package com.tabu.service;

import com.tabu.model.Settings;
import com.tabu.repository.SettingsRepository;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {
	private final SettingsRepository settingsRepository;

	public SettingsService(SettingsRepository settingsRepository) {
		this.settingsRepository = settingsRepository;
	}

	public Settings get() {
		return settingsRepository.findById(1L).orElseGet(() -> settingsRepository.save(new Settings()));
	}

	@Transactional
	public Settings update(Settings newSettings) {
		newSettings.setId(1L);
		return settingsRepository.save(newSettings);
	}
}


