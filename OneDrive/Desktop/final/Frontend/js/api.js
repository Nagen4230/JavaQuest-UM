// Talks to the Java backend. Override with <script>window.JAVAQUEST_API='http://host:8080'</script> if needed.
const API_BASE = window.JAVAQUEST_API || 'http://localhost:8080';

function exceptionTypeFor(status, message = '') {
  if (status === 401) return 'AuthenticationException';
  if (status === 404) return /game/i.test(message) ? 'GameNotFoundException' : 'AccountNotFoundException';
  if (status === 409) return 'UsernameTakenException';
  if (status === 507) return 'StorageFullException';
  if (status === 403) return /heart|lives/i.test(message) ? 'OutOfLivesException' : 'StageLockedException';
  if (status === 400) return /empty/i.test(message) ? 'EmptyAnswerException' : 'ValidationException';
  return 'BackendException';
}

// Never throws: network and server problems come back as { status: 'ERROR', exceptionType, message }.
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
  } catch {
    return { status: 'ERROR', exceptionType: 'ConnectionException',
      message: `Cannot reach the backend. Make sure the Java server is running at ${API_BASE}.` };
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    const message = data.error || data.message || `HTTP ${response.status}`;
    return { status: 'ERROR', exceptionType: data.exceptionType || exceptionTypeFor(response.status, message), message };
  }
  return data;
}
const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) });

const GAME_DETAILS = {
  G01: { mode:'BUG_HUNTER', dimensionLabel:'The Overworld', difficulty:'Easy', timeLimit:60, xpReward:50, starterCode:'public class LoopSum {\n    public static int sumToN(int n) {\n        int sum = 0;\n        int i = 1;\n        while (i < n) { // Bug: stops before n\n            sum += i;\n            i++;\n        }\n        return sum;\n    }\n}', options:[] },
  G02: { mode:'OUTPUT_PREDICTOR', dimensionLabel:'The Nether', difficulty:'Easy', timeLimit:45, xpReward:50, starterCode:'int[][] grid = {{2, 4, 6}, {1, 3, 5}};\nint total = 0;\nfor (int c = 0; c < 3; c++) {\n    total += grid[0][c] - grid[1][c];\n}\nSystem.out.println(total);', options:['3','4','5','6'] },
  G03: { mode:'CODE_BLOCKS', dimensionLabel:'The End', difficulty:'Medium', timeLimit:60, xpReward:75, blocks:['public static void swap(int[] arr, int i, int j) {','    int temp = arr[i];','    arr[i] = arr[j];','    arr[j] = temp;','}'], options:[] },
  G04: { mode:'BUG_HUNTER', dimensionLabel:'The Overworld', difficulty:'Medium', timeLimit:60, xpReward:100, starterCode:'class Weapon {\n    protected int damage;\n    public Weapon(int damage) { this.damage = damage; }\n}\npublic class DiamondSword extends Weapon {\n    public DiamondSword() {\n        this.damage = 7;\n    }\n}', options:[] },
  G05: { mode:'OUTPUT_PREDICTOR', dimensionLabel:'The Nether', difficulty:'Hard', timeLimit:50, xpReward:120, starterCode:'try {\n    int x = 10 / 0;\n    System.out.print("A");\n} catch (ArithmeticException e) {\n    System.out.print("B");\n} finally {\n    System.out.print("C");\n}', options:['ABC','BC','AC','B'] },
  G06: { mode:'CODE_BLOCKS', dimensionLabel:'The End', difficulty:'Hard', timeLimit:75, xpReward:150, blocks:['PrintWriter out = new PrintWriter("players.txt");','out.println("ali,250,3");','out.flush();','out.close();'], options:[] }
};

function playerResult(data) {
  const p = data.player || data;
  return {
    status: 'OK',
    username: p.username,
    xp: p.xp ?? 0,
    hearts: p.hearts ?? 3,
    streak: p.streak ?? 0,
    unlockedStage: p.unlockedStage ?? 1,
    completed: Array.isArray(p.completed) ? p.completed : [],
    avatar: p.avatar || undefined
  };
}

export const ApiAdapter = {
  async login(username, password) {
    const d = await post('/login', { username, password });
    return d.status === 'ERROR' ? d : playerResult(d);
  },
  async register(username, password) {
    const d = await post('/register', { username, password });
    return d.status === 'ERROR' ? d : playerResult(d);
  },
  // Returns { games, player } or an error object.
  async fetchGames(username) {
    const [g, p] = await Promise.all([
      request('/games'),
      request(`/player?username=${encodeURIComponent(username)}`)
    ]);
    if (g.status === 'ERROR') return g;
    if (p.status === 'ERROR') return p;
    const player = playerResult(p);
    const games = (g.games || []).map(game => ({
      ...game,
      ...(GAME_DETAILS[game.id] || {}),
      locked: game.stage > player.unlockedStage,
      completed: player.completed.includes(game.id)
    }));
    return { status: 'OK', games, player };
  },
  async submitAttempt(username, gameId, userAnswer) {
    const d = await post('/submit', { username, gameId, answer: userAnswer });
    if (d.status === 'ERROR') return d;
    const p = playerResult(d);
    return {
      status: 'OK',
      correct: !!d.correct,
      alreadyCompleted: !!d.alreadyCompleted,
      xp: p.xp,
      xpEarned: d.xpEarned ?? 0,
      hearts: p.hearts,
      streak: p.streak,
      unlockedStage: p.unlockedStage,
      completed: p.completed,
      aiHint: d.aiExplanation || d.message || (d.correct ? 'Quest cleared!' : 'Review your answer and try again.')
    };
  },
  async handleTimeout(username, gameId) { return post('/timeout', { username, gameId }); },
  async refillHearts(username) { return post('/refill', { username }); },
  async saveAvatar(username, avatar) { return post('/avatar', { username, ...avatar }); },
  async fetchLeaderboard() {
    const d = await request('/leaderboard');
    if (d.status === 'ERROR') return d;
    return (d.leaderboard || []).map((p, i) => ({
      rank: p.rank || i + 1, username: p.username, xp: p.xp || 0, streak: p.streak || 0, avatar: p.avatar
    }));
  }
};
