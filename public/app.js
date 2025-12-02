const baseUrl = window.location.origin;
let currentUser = null;

const qs = (selector) => document.querySelector(selector);

const tabs = document.querySelectorAll('.tab');
const forms = document.querySelectorAll('.form');
tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((btn) => btn.classList.remove('active'));
    forms.forEach((form) => form.classList.remove('active'));
    tab.classList.add('active');
    const target = tab.dataset.tab;
    document.getElementById(`${target}Form`).classList.add('active');
  });
});

document.querySelectorAll('[data-scroll]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const section = document.querySelector(btn.dataset.scroll);
    section?.scrollIntoView({ behavior: 'smooth' });
  });
});

const signupForm = qs('#signupForm');
const loginForm = qs('#loginForm');
const profilePanel = qs('#profilePanel');
const dashboard = qs('#dashboard');
const liveSection = qs('#liveSection');
const resultsPanel = qs('#resultsPanel');
const resultsContent = qs('#resultsContent');
const resultsTitle = qs('#resultsTitle');
const bmiForm = qs('#bmiForm');
const bmiResult = qs('#bmiResult');
const bmiCategory = qs('#bmiCategory');
const bmiMessage = qs('#bmiMessage');
const workoutGallery = qs('#workoutGallery');
const achievementsList = qs('#achievementsList');
const poseDetectButton = qs('#poseDetectButton');

const showToast = (message, type = 'info') => {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('visible'), 50);
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 300);
  }, 2600);
};

const bmiMessages = {
  underweight: 'Let’s focus on nourishing practices and gentle strength.',
  healthy: 'Beautiful balance. Keep nurturing your routine.',
  overweight: 'Steady, mindful movement will help you feel lighter.',
  obese: 'We’ll take compassionate steps to support your journey.',
};

const categorizeBmiClient = (bmi) => {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'healthy';
  if (bmi < 30) return 'overweight';
  return 'obese';
};

const updateMetrics = (user) => {
  qs('#welcomeName').textContent = `Welcome, ${user.name}!`;
  qs('#profileBmi').textContent = user.bmi;
  qs('#profileBmiCategory').textContent = `${user.bmiCategory} range`;
  qs('#profileStreak').textContent = user.streakDays ?? 7;
  qs('#profileMinutes').textContent = user.minutesPracticed ?? 720;
  qs('#profileReps').textContent = user.totalReps ?? 1248;
  qs('#totalSessions').textContent = Math.max(24, (user.streakDays || 7) + 17);
  qs('#practiceMinutes').textContent = `${user.minutesPracticed ?? 720} min`;
  qs('#currentStreak').textContent = `${user.streakDays ?? 7} days`;
  qs('#totalReps').textContent = user.totalReps ?? 1248;
  qs('#profileAge').textContent = user.age ?? '--';
  qs('#profileHeight').textContent = user.heightCm ?? '--';
  qs('#profileWeight').textContent = user.weightKg ?? '--';
};

const renderAchievements = (items = []) => {
  if (!achievementsList) return;
  if (!items.length) {
    achievementsList.innerHTML = '<p class="muted">Complete a practice to unlock new achievements.</p>';
    return;
  }
  achievementsList.innerHTML = items
    .map(
      (item) => `
      <div class="achievement">
        <div>
          <p class="ach-title">${item.title}</p>
          <small>${item.date ? new Date(item.date).toLocaleDateString() : 'Today'}</small>
        </div>
        <span class="badge">${item.tag || 'New'}</span>
      </div>
    `,
    )
    .join('');
};

const renderState = (user) => {
  currentUser = user;
  updateMetrics(user);
  renderAchievements(user.achievements || []);
  profilePanel.classList.remove('hidden');
  dashboard.classList.remove('hidden');
  liveSection.classList.remove('hidden');
  showToast('Dashboard unlocked! Scroll down to explore.', 'success');
  dashboard.scrollIntoView({ behavior: 'smooth' });
};

signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(signupForm));
  try {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        age: Number(data.age),
        heightCm: Number(data.heightCm),
        weightKg: Number(data.weightKg),
      }),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    const payload = await res.json();
    renderState(payload.user);
  } catch (error) {
    showToast(error.message || 'Could not sign up', 'error');
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(loginForm));
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).message);
    const payload = await res.json();
    renderState(payload.user);
  } catch (error) {
    showToast(error.message || 'Login failed', 'error');
  }
});

const requireUser = () => {
  if (!currentUser) {
    showToast('Log in to see personalized content.', 'error');
    return false;
  }
  return true;
};

const renderExercises = (items) =>
  items
    .map(
      (item) => `
    <div class="result-item">
      <h4>${item.name} · <small>${item.level}</small></h4>
      <p>${item.description || ''}</p>
      <p><strong>Duration:</strong> ${item.duration} min · <strong>Focus:</strong> ${item.focus?.join(', ')}</p>
      <p><strong>Benefits:</strong> ${item.benefits?.join(', ')}</p>
    </div>`,
    )
    .join('');

const renderVideos = (items) =>
  items
    .map(
      (video) => `
    <div class="result-item">
      <div class="video-row">
        <img src="${video.thumbnail}" alt="${video.title}" />
        <div>
          <h4>${video.title}</h4>
          <p>${video.duration} min · ${video.level}</p>
          <a class="btn ghost" href="https://youtu.be/${video.youtubeId}" target="_blank" rel="noopener">Play on YouTube</a>
        </div>
      </div>
    </div>`,
    )
    .join('');

const openPanel = (title, html) => {
  resultsTitle.textContent = title;
  resultsContent.innerHTML = html || '<p>No data yet.</p>';
  resultsPanel.classList.remove('hidden');
  resultsPanel.scrollIntoView({ behavior: 'smooth' });
};

qs('#resultsClose').addEventListener('click', () => {
  resultsPanel.classList.add('hidden');
});

const handleAiRecommendations = async () => {
  if (!requireUser()) return;
  try {
    const res = await fetch(
      `${baseUrl}/api/exercises?bmiCategory=${currentUser.bmiCategory}&gender=${currentUser.gender}`,
    );
    if (!res.ok) throw new Error('Could not fetch exercises');
    const data = await res.json();
    openPanel('AI Suggested Sessions', renderExercises(data.exercises));
  } catch (error) {
    showToast(error.message, 'error');
  }
};

const handleYoutubeRecommendations = async () => {
  if (!requireUser()) return;
  try {
    const res = await fetch(`${baseUrl}/api/videos?bmiCategory=${currentUser.bmiCategory}`);
    if (!res.ok) throw new Error('Could not fetch videos');
    const data = await res.json();
    openPanel('YouTube Recommendations', renderVideos(data.videos));
  } catch (error) {
    showToast(error.message, 'error');
  }
};

const handleLibraryView = async () => {
  try {
    const res = await fetch(`${baseUrl}/api/exercises/library`);
    if (!res.ok) throw new Error('Could not fetch library');
    const data = await res.json();
    openPanel('Full Exercise Library', renderExercises(data.exercises));
  } catch (error) {
    showToast(error.message, 'error');
  }
};

qs('#btnAi').addEventListener('click', handleAiRecommendations);
qs('#btnYoutube').addEventListener('click', handleYoutubeRecommendations);
qs('#btnLibrary').addEventListener('click', handleLibraryView);

qs('#heroAiBtn')?.addEventListener('click', handleAiRecommendations);
qs('#heroYoutubeBtn')?.addEventListener('click', handleYoutubeRecommendations);
qs('#heroLibraryBtn')?.addEventListener('click', handleLibraryView);

qs('#btnLiveYoga').addEventListener('click', () => {
  showToast('Live yoga ML model coming soon. Placeholder ready.', 'info');
});

qs('#btnDietChart').addEventListener('click', () => {
  showToast('Diet chart model coming soon.', 'info');
});

qs('#chatbotButton').addEventListener('click', () => showToast('Chatbot placeholder. Hook up your ML bot here.', 'info'));

poseDetectButton?.addEventListener('click', () => showToast('Pose detection ML model placeholder ready.', 'info'));

if (bmiForm) {
  const heightInput = bmiForm.querySelector('[name="height"]');
  const weightInput = bmiForm.querySelector('[name="weight"]');
  bmiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const height = Number(heightInput?.value);
    const weight = Number(weightInput?.value);
    if (!height || !weight) {
      showToast('Please provide both height and weight.', 'error');
      return;
    }
    const heightMeters = height / 100;
    if (!heightMeters) return;
    const bmi = Number((weight / (heightMeters * heightMeters)).toFixed(1));
    const categoryKey = categorizeBmiClient(bmi);
    const categoryText = {
      underweight: 'Underweight range',
      healthy: 'Healthy range',
      overweight: 'Overweight range',
      obese: 'Obese range',
    }[categoryKey];
    bmiResult.textContent = bmi.toString();
    bmiCategory.textContent = categoryText;
    bmiMessage.textContent = bmiMessages[categoryKey];
  });
}

const renderWorkoutCards = (videos = []) => {
  if (!workoutGallery) return;
  if (!videos.length) {
    workoutGallery.innerHTML = '<p class="muted">Videos will appear here once seeded.</p>';
    return;
  }
  workoutGallery.innerHTML = videos
    .map(
      (video) => `
    <article class="workout-card">
      <img src="${video.thumbnail}" alt="${video.title}" />
      <div>
        <p class="level-tag">${video.level}</p>
        <h3>${video.title}</h3>
        <p>${video.duration} min · ${video.goals?.join(', ') || 'mindful flow'}</p>
        <a class="btn ghost" href="https://youtu.be/${video.youtubeId}" target="_blank" rel="noopener">Play Video</a>
      </div>
    </article>
  `,
    )
    .join('');
};

const loadCuratedVideos = async () => {
  try {
    const res = await fetch(`${baseUrl}/api/videos`);
    if (!res.ok) throw new Error('Could not load curated workouts');
    const data = await res.json();
    renderWorkoutCards(data.videos || []);
  } catch (error) {
    renderWorkoutCards([]);
    console.error(error);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  loadCuratedVideos();
});

const toastStyles = document.createElement('style');
toastStyles.textContent = `
.toast {
  position: fixed;
  left: 50%;
  top: 1.5rem;
  transform: translateX(-50%) translateY(-20px);
  background: #fff;
  padding: 0.9rem 1.2rem;
  border-radius: 16px;
  box-shadow: 0 15px 40px rgba(23,59,47,0.15);
  opacity: 0;
  transition: all 0.25s ease;
  z-index: 20;
  font-weight: 600;
}
.toast.visible { transform: translateX(-50%) translateY(0); opacity: 1; }
.toast.success { border-left: 6px solid #3dc692; }
.toast.error { border-left: 6px solid #f75f5c; }
.toast.info { border-left: 6px solid #f59e3b; }
.video-row {
  display: flex;
  gap: 1rem;
  align-items: center;
}
.video-row img {
  width: 120px;
  border-radius: 12px;
  object-fit: cover;
}
@media (max-width: 520px) {
  .video-row { flex-direction: column; align-items: flex-start; }
  .video-row img { width: 100%; }
}
`;
document.head.appendChild(toastStyles);

