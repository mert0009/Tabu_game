package com.tabu.model;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "settings")
public class Settings {
	@Id
	private Long id = 1L; // singleton row

	private int roundTimeSeconds = 60;
	private int pointsPerCorrect = 1;
	private int penaltyTaboo = -1;
	private int penaltySkip = 0;
	private int pointsToWin = 15;
	private boolean allowSkips = true;
	private String defaultTheme = "General";
	private String defaultGameMode; // "freestyle" | "progressive" | null
	private String settingsMode = "default"; // "default" or "freestyle"

	@Enumerated(EnumType.STRING)
	private Language defaultLanguage = Language.EN;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public int getRoundTimeSeconds() {
		return roundTimeSeconds;
	}

	public void setRoundTimeSeconds(int roundTimeSeconds) {
		this.roundTimeSeconds = roundTimeSeconds;
	}

	public int getPointsPerCorrect() {
		return pointsPerCorrect;
	}

	public void setPointsPerCorrect(int pointsPerCorrect) {
		this.pointsPerCorrect = pointsPerCorrect;
	}

	public int getPenaltyTaboo() {
		return penaltyTaboo;
	}

	public void setPenaltyTaboo(int penaltyTaboo) {
		this.penaltyTaboo = penaltyTaboo;
	}

	public int getPenaltySkip() {
		return penaltySkip;
	}

	public void setPenaltySkip(int penaltySkip) {
		this.penaltySkip = penaltySkip;
	}

	public int getPointsToWin() {
		return pointsToWin;
	}

	public void setPointsToWin(int pointsToWin) {
		this.pointsToWin = pointsToWin;
	}

	public boolean isAllowSkips() {
		return allowSkips;
	}

	public void setAllowSkips(boolean allowSkips) {
		this.allowSkips = allowSkips;
	}

	public String getDefaultTheme() {
		return defaultTheme;
	}

	public void setDefaultTheme(String defaultTheme) {
		this.defaultTheme = defaultTheme;
	}

	public Language getDefaultLanguage() {
		return defaultLanguage;
	}

	public void setDefaultLanguage(Language defaultLanguage) {
		this.defaultLanguage = defaultLanguage;
	}

	public String getDefaultGameMode() {
		return defaultGameMode;
	}

	public void setDefaultGameMode(String defaultGameMode) {
		this.defaultGameMode = defaultGameMode;
	}

	public String getSettingsMode() {
		return settingsMode;
	}

	public void setSettingsMode(String settingsMode) {
		this.settingsMode = settingsMode;
	}
}


