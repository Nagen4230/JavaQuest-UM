# JavaQuest UM — Integrated Project

Frontend HTML/CSS/JavaScript and Java backend are integrated and use a real HTTP API. The frontend no longer uses mock data.

## Requirements
- JDK 17 or newer (JDK 21 recommended)
- Python 3 (only for serving the frontend locally)
- Modern browser

## Run on Windows
1. Extract the complete project folder.
2. Double-click `start-windows.bat`.
3. Keep both terminal windows open.
4. Open `http://localhost:5500` if the browser does not open automatically.

## Run on macOS / Linux
```bash
chmod +x start-macos-linux.sh
./start-macos-linux.sh
```

Or run manually:
```bash
cd java_learning_backend
javac -d out src/*.java
java -cp out ApiServer
```
In another terminal, from the project root:
```bash
python3 -m http.server 5500 --directory Frontend
```
Then open `http://localhost:5500`.

## Connected features
- Login and registration
- Six minigames and stage locks
- Server-side answer evaluation, XP and hearts
- Timeout and heart refill
- Player profile and avatar persistence
- Leaderboard
- Attempt history in `java_learning_backend/data/history.txt`
- Optional AI Tutor using `OPENAI_API_KEY`

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/login` | Login (creates account on first login) |
| POST | `/register` | Register account |
| GET | `/games` | List minigames |
| POST | `/submit` | Submit an answer |
| POST | `/timeout` | Record timer timeout |
| POST | `/refill` | Restore hearts |
| POST | `/avatar` | Save avatar |
| GET | `/player?username=...` | Player profile |
| GET | `/leaderboard` | XP leaderboard |

## AI Tutor (optional)
Set `OPENAI_API_KEY` in the environment before starting the Java server. The app still works without it; the backend returns a built-in tutor hint.

PowerShell:
```powershell
$env:OPENAI_API_KEY="YOUR_API_KEY"
java -cp out ApiServer
```

## Notes
- The backend listens on port `8080`; the frontend is served on port `5500`.
- If port 8080 is already occupied, stop the other service before starting JavaQuest.
- This is a learning/demo application. Passwords are currently stored as plain text in a local file; do not deploy it publicly or reuse important passwords.
- Player progress is stored in `java_learning_backend/data/`. Back up this folder to preserve progress.
