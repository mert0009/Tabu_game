# Tabu Game (TR / EN) - Full Stack

React frontend + Spring Boot backend with bilingual cards (Turkish/English), 200 cards across 4 difficulties, themes, configurable settings, and a playable game board with timer and scoreboard.

## Run locally

Prereqs:
- Java 17+
- Maven 3.9+
- Node 18+

Backend:
1. Open a terminal:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   - Runs on http://localhost:8090
   - H2 console: http://localhost:8090/h2 (JDBC: jdbc:h2:mem:tabugame)

Frontend:
1. New terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   - App on http://localhost:5174

The backend has CORS enabled for http://localhost:5174 and http://localhost:3000.

## Features
- 200 bilingual Tabu cards (50 Easy, 50 Moderate, 50 Hard, 50 Legendary)
- Themes (create/rename/delete)
- Settings: round time, points per correct, taboo/skip penalties, points to win, default language/theme, allow skips
- Game board: timer, card view, controls (correct/taboo/skip), scoreboard (add teams, rename, +/- points)
- Keyboard shortcuts: Space start/stop, C correct, T taboo, S skip, N next card

## API
Base URL: `http://localhost:8090/api`

- Settings
  - GET `/settings` → returns the current settings
  - PUT `/settings` → updates settings (send full Settings JSON)
- Themes
  - GET `/themes` → list all themes
  - POST `/themes` → create theme `{ "name": "Christmas" }`
  - PUT `/themes/{id}` → rename `{ "name": "New Name" }`
  - DELETE `/themes/{id}` → delete theme
  - POST `/themes/sync` → scan all cards and add any missing themes (use this if you only see "General")
- Cards
  - GET `/cards/random?difficulty=EASY&theme=General` → returns one random card or 204 No Content
  - GET `/cards?difficulty=...&theme=...&limit=...` → list cards (filtered)
  - POST `/cards` → create one card (Card JSON below)
  - POST `/cards/bulk` → create many cards
- Status
  - GET `/status` → `{ "status": "ok", "cards": <count>, "themes": <count> }`

Card shape (returned by backend):
```json
{
  "id": 1,
  "difficulty": "EASY",
  "theme": "General",
  "targetEn": "Apple",
  "targetTr": "Elma",
  "tabooEn": ["Fruit","Tree","iPhone"],
  "tabooTr": ["Meyve","Ağaç","iPhone"]
}
```

Example calls
- List themes:
  - `GET http://localhost:8090/api/themes`
- Sync themes from cards if only "General" is present:
  - `POST http://localhost:8090/api/themes/sync`
- Data status:
  - `GET http://localhost:8090/api/status`

## Notes
- Data is stored in an in-memory H2 database and seeded on startup from `backend/src/main/resources/cards.json`.
- Adjust defaults in `Settings` entity or via UI.


