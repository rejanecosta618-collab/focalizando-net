let users = JSON.parse(localStorage.getItem('users')) || [];
let posts = JSON.parse(localStorage.getItem('posts')) || [];
let stories = JSON.parse(localStorage.getItem('stories')) || [];
let reels = JSON.parse(localStorage.getItem('reels')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

if (document.getElementById('feed')) {
  renderStories();
  renderFeed();
  renderReels();

  document.getElementById('postBtn').onclick = () => document.getElementById('mediaInput').click();
  document.getElementById('mediaInput').onchange = e => addPost(e);

  document.getElementById('addStoryBtn').onclick = () => document.getElementById('storyInput').click();
  document.getElementById('storyInput').onchange = e => addStory(e);

  document.getElementById('addReelBtn').onclick = () => document.getElementById('reelInput').click();
  document.getElementById('reelInput').onchange = e => addReel(e);
}

// === POSTS ===
function addPost(e) {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    const caption = prompt("Escreva uma legenda:");
    posts.unshift({
      id: Date.now(),
      user: currentUser.username,
      media: reader.result,
      caption,
      likes: 0,
      comments: []
    });
    localStorage.setItem('posts', JSON.stringify(posts));
    renderFeed();
  };
  reader.readAsDataURL(file);
}

function renderFeed() {
  const feed = document.getElementById('feed');
  feed.innerHTML = '';
  posts.forEach(p => {
    feed.innerHTML += `
      <div class="post">
        <div class="post-header">
          <img src="default-avatar.png">
          <strong>@${p.user}</strong>
        </div>
        ${p.media.includes('video')
          ? `<video class="post-media" controls src="${p.media}"></video>`
          : `<img class="post-media" src="${p.media}" />`}
        <div class="post-actions">
          <button onclick="likePost(${p.id})">❤️ ${p.likes}</button>
          <button onclick="openComments(${p.id})">💬</button>
          <button onclick="sharePost(${p.id})">🔗</button>
        </div>
        <div class="post-caption">
          <strong>@${p.user}</strong> ${p.caption || ''}
        </div>
      </div>`;
  });
}

// === CURTIR, COMENTAR, COMPARTILHAR ===
function likePost(id) {
  const post = posts.find(p => p.id === id);
  post.likes++;
  localStorage.setItem('posts', JSON.stringify(posts));
  renderFeed();
}

let selectedPost = null;

function openComments(id) {
  selectedPost = posts.find(p => p.id === id);
  const list = document.getElementById('commentList');
  const modal = document.getElementById('commentModal');
  list.innerHTML = selectedPost.comments.map(c => `<p><b>@${c.user}</b> ${c.text}</p>`).join('');
  modal.classList.remove('hidden');
}

function addComment() {
  const text = document.getElementById('commentInput').value.trim();
  if (!text) return;
  selectedPost.comments.push({ user: currentUser.username, text });
  localStorage.setItem('posts', JSON.stringify(posts));
  openComments(selectedPost.id);
  document.getElementById('commentInput').value = '';
}

function sharePost(id) {
  const link = window.location.href;
  navigator.clipboard.writeText(link);
  alert("Link copiado para compartilhar!");
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

// === STORIES ===
function addStory(e) {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    stories.unshift({ user: currentUser.username, media: reader.result, time: Date.now() });
    localStorage.setItem('stories', JSON.stringify(stories));
    renderStories();
  };
  reader.readAsDataURL(file);
}

function renderStories() {
  const container = document.getElementById('stories');
  stories = stories.filter(s => Date.now() - s.time < 24 * 60 * 60 * 1000);
  localStorage.setItem('stories', JSON.stringify(stories));
  container.innerHTML = stories.map(s => `
    <div class="story" style="background-image:url('${s.media}')" onclick="viewStory('${s.user}')"></div>
  `).join('');
}

function viewStory(user) {
  const story = stories.find(s => s.user === user);
  const modal = document.getElementById('storyModal');
  const content = document.getElementById('storyContent');
  content.innerHTML = story.media.includes('video')
    ? `<video src="${story.media}" autoplay></video>`
    : `<img src="${story.media}" />`;
  modal.classList.remove('hidden');
  setTimeout(() => closeModal('storyModal'), 5000);
}

// === REELS ===
function addReel(e) {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    reels.unshift({ user: currentUser.username, video: reader.result, time: Date.now() });
    localStorage.setItem('reels', JSON.stringify(reels));
    renderReels();
  };
  reader.readAsDataURL(file);
}

function renderReels() {
  const container = document.getElementById('reels');
  container.innerHTML = reels.map((r, i) => `
    <div class="reel" onclick="viewReel(${i})">
      <video src="${r.video}"></video>
    </div>
  `).join('');
}

function viewReel(index) {
  const modal = document.getElementById('storyModal');
  const content = document.getElementById('storyContent');
  const reel = reels[index];
  content.innerHTML = `<video src="${reel.video}" controls autoplay></video>`;
  modal.classList.remove('hidden');
}

// Navegação
function goToProfile() { window.location.href = 'profile.html'; }
