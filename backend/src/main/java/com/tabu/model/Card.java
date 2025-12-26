package com.tabu.model;

import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cards")
public class Card {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Enumerated(EnumType.STRING)
	private Difficulty difficulty;

	private String theme; // simple theme name

	private String targetEn;
	private String targetTr;

	@ElementCollection
	private List<String> tabooEn = new ArrayList<>();

	@ElementCollection
	private List<String> tabooTr = new ArrayList<>();

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Difficulty getDifficulty() {
		return difficulty;
	}

	public void setDifficulty(Difficulty difficulty) {
		this.difficulty = difficulty;
	}

	public String getTheme() {
		return theme;
	}

	public void setTheme(String theme) {
		this.theme = theme;
	}

	public String getTargetEn() {
		return targetEn;
	}

	public void setTargetEn(String targetEn) {
		this.targetEn = targetEn;
	}

	public String getTargetTr() {
		return targetTr;
	}

	public void setTargetTr(String targetTr) {
		this.targetTr = targetTr;
	}

	public List<String> getTabooEn() {
		return tabooEn;
	}

	public void setTabooEn(List<String> tabooEn) {
		this.tabooEn = tabooEn;
	}

	public List<String> getTabooTr() {
		return tabooTr;
	}

	public void setTabooTr(List<String> tabooTr) {
		this.tabooTr = tabooTr;
	}
}


