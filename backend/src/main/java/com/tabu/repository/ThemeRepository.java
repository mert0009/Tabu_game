package com.tabu.repository;

import com.tabu.model.Theme;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ThemeRepository extends JpaRepository<Theme, Long> {
	boolean existsByName(String name);
	Optional<Theme> findByName(String name);
}


