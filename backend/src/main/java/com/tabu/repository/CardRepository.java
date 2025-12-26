package com.tabu.repository;

import com.tabu.model.Card;
import com.tabu.model.Difficulty;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CardRepository extends JpaRepository<Card, Long> {
	List<Card> findByTheme(String theme);
	List<Card> findByDifficulty(Difficulty difficulty);
	List<Card> findByDifficultyAndTheme(Difficulty difficulty, String theme);

	@Query("SELECT c FROM Card c WHERE (:difficulty IS NULL OR c.difficulty = :difficulty) AND (:theme IS NULL OR c.theme = :theme)")
	List<Card> findFiltered(@Param("difficulty") Difficulty difficulty, @Param("theme") String theme, Pageable pageable);
}


