import { store } from './store.js';

export const Router = {
  navigate(viewName) {
    const valid = ['auth', 'dashboard', 'arena', 'leaderboard'];
    if (!valid.includes(viewName)) return;
    if (viewName !== 'auth' && !store.getState().currentUser) viewName = 'auth';

    store.setState({ activeView: viewName });
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active-view'));
    document.getElementById(`view-${viewName}`)?.classList.add('active-view');
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.view === viewName));

    // Apply Minecraft Login Sky & Terrain panorama for Auth, Command Center, and Hall of Fame
    if (viewName !== 'arena') {
      document.body.classList.remove('theme-overworld', 'theme-nether', 'theme-end');
      document.body.classList.add('theme-minecraft-home');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};