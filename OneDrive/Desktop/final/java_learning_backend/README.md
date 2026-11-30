# JavaQuest UM Backend

This backend is integrated with the `Frontend/` application in the project root.

## Requirements
- JDK 17 or newer
- No Maven/Gradle or third-party Java libraries required

## Start
From this directory:
```powershell
# Windows PowerShell
javac -d out src\*.java
java -cp out ApiServer
```

```bash
# macOS / Linux
mkdir -p out
javac -d out src/*.java
java -cp out ApiServer
```

The API listens on `http://localhost:8080`. Serve the frontend separately at `http://localhost:5500`; see the root `README.md` and launch scripts.

## Endpoints
- `POST /login` — login; first login creates a player account
- `POST /register` — registration
- `GET /games` — six game definitions
- `POST /submit` — server-side answer validation, XP and stage progression
- `POST /timeout` — consume one heart after timeout
- `POST /refill` — restore hearts
- `POST /avatar` — persist avatar configuration
- `GET /player?username=...` — player profile
- `GET /leaderboard` — leaderboard sorted by XP

## Optional AI Tutor
Set `OPENAI_API_KEY` before starting the server. Without a key, the built-in fallback hint is used.

PowerShell:
```powershell
$env:OPENAI_API_KEY="YOUR_API_KEY"
java -cp out ApiServer
```

macOS / Linux:
```bash
export OPENAI_API_KEY="YOUR_API_KEY"
java -cp out ApiServer
```

## Persistence
- `data/players.txt` — player credentials, XP, hearts, unlocked stage and avatar
- `data/games.txt` — game definitions
- `data/history.txt` — submitted attempts

This is a learning/demo project. Passwords are stored as plain text; do not expose the server publicly or use an important password.
