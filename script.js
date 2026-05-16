const audio = document.getElementById('audio');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const title = document.getElementById('title');
const artist = document.getElementById('artist');
const coverImage = document.getElementById('cover-image');
const cover = document.querySelector('.cover');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeBar = document.getElementById('volume-bar');
const volumeIcon = document.getElementById('volume-icon');
const playlistEl = document.getElementById('playlist');

// Sample royalty-free music from Pixabay
const songs = [
    {
        title: 'SoundHelix Song 1',
        artist: 'T. Schürger',
        src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        cover: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&q=80'
    },
    {
        title: 'SoundHelix Song 2',
        artist: 'T. Schürger',
        src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80'
    },
    {
        title: 'SoundHelix Song 3',
        artist: 'T. Schürger',
        src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        cover: 'https://images.unsplash.com/photo-1493225457124-a1a2a5f56468?w=500&q=80'
    }
];

let songIndex = 0;
let isPlaying = false;

// Format time to MM:SS
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Load song details into DOM
function loadSong(song) {
    title.innerText = song.title;
    artist.innerText = song.artist;
    audio.src = song.src;
    coverImage.src = song.cover;
    updatePlaylistHighlight();
    
    // Reset progress bar on load
    progressBar.value = 0;
    currentTimeEl.innerText = '0:00';
}

// Play song
function playSong() {
    isPlaying = true;
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    cover.classList.add('playing');
    audio.play();
}

// Pause song
function pauseSong() {
    isPlaying = false;
    playBtn.innerHTML = '<i class="fas fa-play"></i>';
    cover.classList.remove('playing');
    audio.pause();
}

// Previous song
function prevSong() {
    songIndex--;
    if (songIndex < 0) {
        songIndex = songs.length - 1;
    }
    loadSong(songs[songIndex]);
    if (isPlaying) playSong();
}

// Next song
function nextSong() {
    songIndex++;
    if (songIndex > songs.length - 1) {
        songIndex = 0;
    }
    loadSong(songs[songIndex]);
    if (isPlaying) playSong();
}

// Update progress bar & time
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    
    if (duration) {
        durationEl.innerText = formatTime(duration);
    }
    currentTimeEl.innerText = formatTime(currentTime);

    const progressPercent = (currentTime / duration) * 100;
    if (!isNaN(progressPercent)) {
        progressBar.value = progressPercent;
    }
}

// Set progress when user interacts with progress bar
function setProgress(e) {
    const value = e.target.value;
    const duration = audio.duration;
    if(!isNaN(duration)) {
        audio.currentTime = (value / 100) * duration;
    }
}

// Update volume
function updateVolume(e) {
    audio.volume = e.target.value;
    updateVolumeIcon();
}

// Update volume icon based on level
function updateVolumeIcon() {
    if (audio.volume === 0) {
        volumeIcon.className = 'fas fa-volume-mute';
    } else if (audio.volume < 0.5) {
        volumeIcon.className = 'fas fa-volume-down';
    } else {
        volumeIcon.className = 'fas fa-volume-up';
    }
}

// Toggle mute
function toggleMute() {
    if (audio.volume > 0) {
        audio.dataset.lastVolume = audio.volume; // Store last volume
        audio.volume = 0;
        volumeBar.value = 0;
    } else {
        const lastVol = audio.dataset.lastVolume || 1;
        audio.volume = lastVol;
        volumeBar.value = lastVol;
    }
    updateVolumeIcon();
}

// Render Playlist dynamically
function renderPlaylist() {
    playlistEl.innerHTML = '';
    songs.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item');
        li.innerHTML = `
            <span>${song.title}</span>
            <span style="opacity: 0.7; font-size: 0.8rem;">${song.artist}</span>
        `;
        li.addEventListener('click', () => {
            songIndex = index;
            loadSong(songs[songIndex]);
            playSong();
        });
        playlistEl.appendChild(li);
    });
    updatePlaylistHighlight();
}

// Highlight currently playing song in playlist
function updatePlaylistHighlight() {
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === songIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Event Listeners
playBtn.addEventListener('click', () => {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
});

prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
audio.addEventListener('timeupdate', updateProgress);
progressBar.addEventListener('input', setProgress);
volumeBar.addEventListener('input', updateVolume);
volumeIcon.addEventListener('click', toggleMute);

// Autoplay feature: play next song when current ends
audio.addEventListener('ended', nextSong);

// Wait for audio metadata to load before setting duration
audio.addEventListener('loadedmetadata', () => {
    durationEl.innerText = formatTime(audio.duration);
});

// Initialization
loadSong(songs[songIndex]);
renderPlaylist();
audio.volume = volumeBar.value;
