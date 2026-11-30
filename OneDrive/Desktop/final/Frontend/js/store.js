class Store {
  constructor(initialState = {}) {
    let savedAvatar = null;
    try {
      const raw = localStorage.getItem('javaquest_mc_avatar');
      if (raw) savedAvatar = JSON.parse(raw);
    } catch {}

    this.state = {
      currentUser: null,
      xp: 0,
      hearts: 3,
      streak: 0,
      unlockedStage: 1,
      completed: [],
      activeView: 'auth',
      activeGame: null,
      isSubmitting: false,
      games: [],
      leaderboard: [],
      avatar: savedAvatar || {
        skin: 'ADVENTURER',
        helmet: 'IRON',
        item: 'PICKAXE',
        pet: 'WOLF'
      },
      ...initialState
    };
    this.listeners = new Map();
  }

  getState() { return this.state; }

  setState(updates) {
    const prevState = { ...this.state };
    this.state = { ...this.state, ...updates };
    if (updates.avatar) {
      try { localStorage.setItem('javaquest_mc_avatar', JSON.stringify(this.state.avatar)); } catch {}
    }
    Object.keys(updates).forEach(key => {
      if (this.listeners.has(key)) {
        this.listeners.get(key).forEach(cb => cb(this.state[key], prevState[key], this.state));
      }
    });
  }

  subscribe(key, callback) {
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key).add(callback);
    return () => this.listeners.get(key).delete(callback);
  }
}

export const store = new Store();
