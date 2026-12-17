/**
 * Bima Arya Dewa: Editorial Continuous Music Box & Seamless SPA Engine
 * Provides nonstop background audio across all pages, shuffle, pause, skip,
 * progress scrubber, volume, playlist drawer, and state persistence.
 */

(function () {
  'use strict';

  // ==========================================
  // 1. PLAYLIST DEFINITION (DYNAMIC CMS CAPABLE)
  // ==========================================
  const DEFAULT_PLAYLIST = [
    {
      title: "A Night To Remember",
      artist: "Bima's Study Session",
      tag: "Acoustic Focus",
      file: "sounds/A_Night_To_Remember.mp3",
      coverCode: "ANTR",
    },
    {
      title: "Flawless",
      artist: "Bima's Study Session",
      tag: "Chill Tempo",
      file: "sounds/Flawless.mp3",
      coverCode: "FLWS",
    },
    {
      title: "The Shining",
      artist: "Bima's Study Session",
      tag: "Editorial Mood",
      file: "sounds/The_Shining.mp3",
      coverCode: "SHIN",
    },
    {
      title: "I'm Low On Gas And You Need A Jacket",
      artist: "Pierce The Veil",
      tag: "Pierce The Veil",
      file: "https://www.youtube.com/watch?v=qbWgtW54ork",
      coverCode: "PTVL",
    },
    {
      title: "Entombed",
      artist: "Deftones",
      tag: "Deftones",
      file: "https://www.youtube.com/watch?v=gEXbHKAuHSg",
      coverCode: "ENTM",
    },
    {
      title: "No. 1 Party Anthem",
      artist: "Arctic Monkeys",
      tag: "Arctic Monkeys",
      file: "https://www.youtube.com/watch?v=mGUjVbsYG6E",
      coverCode: "N1PA",
    },
    {
      title: "Swim",
      artist: "Chase Atlantic",
      tag: "Chase Atlantic",
      file: "https://www.youtube.com/watch?v=mC9v5FaLt84",
      coverCode: "SWIM",
    },
    {
      title: "Cherry Waves",
      artist: "Deftones",
      tag: "Deftones",
      file: "https://www.youtube.com/watch?v=jtBmowJLc94",
      coverCode: "CHRY",
    },
    {
      title: "JANE DOE",
      artist: "Kenshi Yonezu, Hikaru Utada",
      tag: "Kenshi Yonezu, Hikaru Utada",
      file: "https://www.youtube.com/watch?v=zuO2fClon98",
      coverCode: "JANE",
    },
    {
      title: "you!",
      artist: "LANY",
      tag: "LANY",
      file: "https://www.youtube.com/watch?v=4S_MovIdU9k",
      coverCode: "YOU!",
    },
    {
      title: "Masterpiece",
      artist: "Motionless In White",
      tag: "Motionless In White",
      file: "https://www.youtube.com/watch?v=rbFaVDfkI00",
      coverCode: "MSTP",
    },
    {
      title: "Welcome to the Black Parade",
      artist: "My Chemical Romance",
      tag: "My Chemical Romance",
      file: "https://www.youtube.com/watch?v=hvl3oCbBWzg",
      coverCode: "WTBP",
    },
    {
      title: "Helena",
      artist: "My Chemical Romance",
      tag: "My Chemical Romance",
      file: "https://www.youtube.com/watch?v=UCCyoocDxBA",
      coverCode: "HLNA",
    },
    {
      title: "Void",
      artist: "The Neighbourhood",
      tag: "The Neighbourhood",
      file: "https://www.youtube.com/watch?v=agdObcVqqMU",
      coverCode: "VOID",
    },
    {
      title: "Brick by Boring Brick",
      artist: "Paramore",
      tag: "Paramore",
      file: "https://www.youtube.com/watch?v=ZRJdVTXkdGI",
      coverCode: "BBBB",
    },
    {
      title: "Million Dollar Houses (The Painter)",
      artist: "Pierce The Veil",
      tag: "Pierce The Veil",
      file: "https://www.youtube.com/watch?v=df3uae1L-Q8",
      coverCode: "MDHP",
    },
    {
      title: "Chasing Cars",
      artist: "Snow Patrol",
      tag: "Snow Patrol",
      file: "https://www.youtube.com/watch?v=GemKqzILV4w",
      coverCode: "CARS",
    },
    {
      title: "I Knew It, I Knew You - From \"Toy Story 5\"",
      artist: "Taylor Swift",
      tag: "Taylor Swift",
      file: "https://www.youtube.com/watch?v=SzJXikN_4wA",
      coverCode: "IKIK",
    },
    {
      title: "(One of Those) Crazy Girls",
      artist: "Paramore",
      tag: "Paramore",
      file: "https://www.youtube.com/watch?v=u22XaV1JRqk",
      coverCode: "CRZY",
    },
    {
      title: "Last Night on Earth",
      artist: "Green Day",
      tag: "Green Day",
      file: "https://www.youtube.com/watch?v=xg_Y7Or_hWM",
      coverCode: "LNOE",
    },
    {
      title: "Crazy For You",
      artist: "Lana Del Rey",
      tag: "Lana Del Rey",
      file: "https://www.youtube.com/watch?v=8Y_mVHd_raw",
      coverCode: "CFYU",
    }
  ];

  let PLAYLIST = [...DEFAULT_PLAYLIST];

  // Try to load playlist from draft localStorage or active CMS data
  function loadDynamicPlaylist() {
    try {
      const draft = localStorage.getItem('cms_draft_content');
      if (draft) {
        const parsed = JSON.parse(draft);
        if (Array.isArray(parsed.playlist) && parsed.playlist.length > 0) {
          PLAYLIST = parsed.playlist;
          return;
        }
      }
    } catch (e) {}

    if (window.CMS_DATA && Array.isArray(window.CMS_DATA.playlist) && window.CMS_DATA.playlist.length > 0) {
      PLAYLIST = window.CMS_DATA.playlist;
    }
  }

  loadDynamicPlaylist();

  const STORAGE_KEY = 'bima_music_box_state_v1';

  // ==========================================
  // 2. STATE INITIALIZATION
  // ==========================================
  let state = {
    currentIndex: 0,
    currentTime: 0,
    isPlaying: false,
    isShuffle: false,
    repeatMode: 'all', // 'all' | 'one' | 'off'
    volume: 0.8,
    isMuted: false,
    isExpanded: false,
    playlistOpen: false,
    shuffleOrder: PLAYLIST.map((_, i) => i),
    shufflePos: 0
  };

  // Load persisted state
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (typeof parsed.currentIndex === 'number' && parsed.currentIndex >= 0 && parsed.currentIndex < PLAYLIST.length) {
        state.currentIndex = parsed.currentIndex;
      }
      if (typeof parsed.currentTime === 'number' && !isNaN(parsed.currentTime)) {
        // Compensate for load latency if it was playing
        const elapsed = parsed.timestamp ? (Date.now() - parsed.timestamp) / 1000 : 0;
        state.currentTime = Math.max(0, parsed.currentTime + (parsed.isPlaying ? Math.min(elapsed, 3) : 0));
      }
      if (typeof parsed.isShuffle === 'boolean') state.isShuffle = parsed.isShuffle;
      if (['all', 'one', 'off'].includes(parsed.repeatMode)) state.repeatMode = parsed.repeatMode;
      if (typeof parsed.volume === 'number') state.volume = Math.max(0, Math.min(1, parsed.volume));
      if (typeof parsed.isMuted === 'boolean') state.isMuted = parsed.isMuted;
      if (typeof parsed.isExpanded === 'boolean') state.isExpanded = parsed.isExpanded;
      if (typeof parsed.isPlaying === 'boolean') state.isPlaying = parsed.isPlaying;
      if (Array.isArray(parsed.shuffleOrder) && parsed.shuffleOrder.length === PLAYLIST.length) {
        state.shuffleOrder = parsed.shuffleOrder;
        state.shufflePos = typeof parsed.shufflePos === 'number' ? parsed.shufflePos : 0;
      }
    }
  } catch (err) {
    console.warn('[MusicBox] Could not read localStorage:', err);
  }

  function getCurrentDuration() {
    if (currentSourceType === 'youtube' && ytPlayer && typeof ytPlayer.getDuration === 'function') {
      const d = ytPlayer.getDuration();
      return isNaN(d) ? 0 : d;
    }
    return audio && audio.duration && !isNaN(audio.duration) ? audio.duration : 0;
  }

  function getCurrentPlaybackTime() {
    if (currentSourceType === 'youtube' && ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
      const c = ytPlayer.getCurrentTime();
      return isNaN(c) ? 0 : c;
    }
    return audio ? audio.currentTime : state.currentTime;
  }

  function saveState() {
    try {
      const toSave = {
        currentIndex: state.currentIndex,
        currentTime: getCurrentPlaybackTime(),
        isPlaying: state.isPlaying,
        isShuffle: state.isShuffle,
        repeatMode: state.repeatMode,
        volume: state.volume,
        isMuted: state.isMuted,
        isExpanded: state.isExpanded,
        shuffleOrder: state.shuffleOrder,
        shufflePos: state.shufflePos,
        timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (err) {
      // ignore storage quota errors
    }
  }

  // ==========================================
  // 3. SHUFFLE HELPER
  // ==========================================
  function generateShuffleOrder(currentIdx) {
    const indices = PLAYLIST.map((_, i) => i);
    // Fisher-Yates
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    // Put current song first in the new shuffle order
    if (typeof currentIdx === 'number') {
      const pos = indices.indexOf(currentIdx);
      if (pos > -1) {
        indices.splice(pos, 1);
        indices.unshift(currentIdx);
      }
    }
    return indices;
  }

  if (state.isShuffle && (!state.shuffleOrder || state.shuffleOrder.length !== PLAYLIST.length)) {
    state.shuffleOrder = generateShuffleOrder(state.currentIndex);
    state.shufflePos = 0;
  }

  // ==========================================
  // 4. AUDIO ELEMENT & EVENT HANDLERS
  // ==========================================
  // 4. HYBRID AUDIO & YOUTUBE ENGINE
  // ==========================================
  let audio = null;
  let isSeeking = false;
  let currentSourceType = 'mp3';
  let ytPlayer = null;
  let ytReady = false;
  let ytApiRequested = false;
  let ytPending = null;
  let ytPollTimer = null;

  function extractYouTubeId(url) {
    if (!url || typeof url !== 'string') return null;
    const trimmed = url.trim();
    const m = trimmed.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function stopYtPolling() {
    if (ytPollTimer) {
      clearInterval(ytPollTimer);
      ytPollTimer = null;
    }
  }

  function startYtPolling() {
    stopYtPolling();
    ytPollTimer = setInterval(() => {
      if (currentSourceType !== 'youtube' || isSeeking) return;
      updateTimeDisplay();
      const cur = getCurrentPlaybackTime();
      if (Math.floor(cur) % 4 === 0) saveState();
    }, 500);
  }

  function showYtNotice(text) {
    const artistEl = document.getElementById('mbFullArtist');
    if (artistEl) {
      artistEl.innerHTML = `<span style="color: var(--accent); font-weight: 600;">${text}</span>`;
    }
  }

  function ensureYouTubePlayer(videoId, startTime, autoPlay) {
    ytPending = { videoId, startTime: startTime || 0, autoPlay: !!autoPlay };

    const createPlayer = () => {
      if (ytPlayer && ytReady) {
        if (ytPending.autoPlay) {
          ytPlayer.loadVideoById({ videoId: ytPending.videoId, startSeconds: ytPending.startTime });
        } else {
          ytPlayer.cueVideoById({ videoId: ytPending.videoId, startSeconds: ytPending.startTime });
        }
        return;
      }
      if (ytPlayer || !window.YT || !window.YT.Player) return;
      const host = document.getElementById('mbYtPlayerHost');
      if (!host) return;
      ytPlayer = new window.YT.Player('mbYtPlayerHost', {
        height: '1',
        width: '1',
        videoId: ytPending.videoId,
        playerVars: {
          autoplay: ytPending.autoPlay ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          playsinline: 1,
          rel: 0
        },
        events: {
          onReady: (event) => {
            ytReady = true;
            event.target.setVolume(Math.round(state.volume * 100));
            if (state.isMuted) event.target.mute();
            if (ytPending && ytPending.autoPlay) {
              event.target.loadVideoById({ videoId: ytPending.videoId, startSeconds: ytPending.startTime });
            }
          },
          onStateChange: (event) => {
            if (currentSourceType !== 'youtube') return;
            const YTState = window.YT.PlayerState;
            if (event.data === YTState.PLAYING) {
              state.isPlaying = true;
              hideResumeToast();
              startYtPolling();
              updateUI();
              saveState();
            } else if (event.data === YTState.PAUSED) {
              state.isPlaying = false;
              stopYtPolling();
              updateUI();
              saveState();
            } else if (event.data === YTState.ENDED) {
              stopYtPolling();
              onTrackEnded();
            }
          },
          onError: () => {
            if (currentSourceType !== 'youtube') return;
            stopYtPolling();
            state.isPlaying = false;
            showYtNotice('YouTube embed blocked by video owner. Skip track.');
            updateUI();
          }
        }
      });
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    if (!ytApiRequested) {
      ytApiRequested = true;
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prevReady === 'function') prevReady();
        createPlayer();
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
  }

  function initAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = state.isMuted ? 0 : state.volume;

    const firstTrack = PLAYLIST[state.currentIndex] || { file: '' };
    const ytId = extractYouTubeId(firstTrack.file);
    if (ytId) {
      currentSourceType = 'youtube';
    } else {
      currentSourceType = 'mp3';
      audio.src = firstTrack.file;
      if (state.currentTime > 0) {
        audio.currentTime = state.currentTime;
      }
    }

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onTrackEnded);
    audio.addEventListener('play', () => {
      if (currentSourceType !== 'mp3') return;
      state.isPlaying = true;
      updateUI();
      saveState();
    });
    audio.addEventListener('pause', () => {
      if (currentSourceType !== 'mp3') return;
      state.isPlaying = false;
      updateUI();
      saveState();
    });
    audio.addEventListener('loadedmetadata', () => {
      updateTimeDisplay();
      if (currentSourceType === 'mp3' && state.currentTime > 0 && Math.abs(audio.currentTime - state.currentTime) > 1) {
        try { audio.currentTime = state.currentTime; } catch (e) {}
      }
    });
    audio.addEventListener('error', (e) => {
      console.warn('[MusicBox] Audio error:', e);
    });

    return audio;
  }

  function playTrack(index, startTime = 0) {
    if (!audio) initAudio();
    if (index < 0 || index >= PLAYLIST.length) index = 0;

    state.currentIndex = index;
    const track = PLAYLIST[index];
    const ytId = extractYouTubeId(track.file);

    if (ytId) {
      currentSourceType = 'youtube';
      if (audio && !audio.paused) audio.pause();
      state.isPlaying = true;
      updateUI();
      ensureYouTubePlayer(ytId, startTime, true);
      saveState();
      return;
    }

    currentSourceType = 'mp3';
    stopYtPolling();
    if (ytPlayer && ytReady && typeof ytPlayer.pauseVideo === 'function') {
      try { ytPlayer.pauseVideo(); } catch (e) {}
    }

    const isSameTrack = audio.src && audio.src.includes(track.file);
    if (!isSameTrack) {
      audio.src = track.file;
      audio.currentTime = startTime;
    } else if (startTime > 0) {
      audio.currentTime = startTime;
    }

    const promise = audio.play();
    if (promise !== undefined) {
      promise.then(() => {
        state.isPlaying = true;
        hideResumeToast();
        updateUI();
        saveState();
      }).catch(err => {
        console.log('[MusicBox] Autoplay prevented by browser:', err);
        state.isPlaying = false;
        showResumeToast();
        updateUI();
      });
    }
  }

  function togglePlayPause() {
    if (!audio) initAudio();
    const track = PLAYLIST[state.currentIndex] || { file: '' };
    const ytId = extractYouTubeId(track.file);

    if (ytId) {
      currentSourceType = 'youtube';
      if (audio && !audio.paused) audio.pause();
      if (!ytPlayer || !ytReady) {
        state.isPlaying = true;
        updateUI();
        ensureYouTubePlayer(ytId, state.currentTime || 0, true);
        return;
      }
      if (state.isPlaying) {
        ytPlayer.pauseVideo();
        state.isPlaying = false;
        stopYtPolling();
      } else {
        ytPlayer.playVideo();
        state.isPlaying = true;
        hideResumeToast();
        startYtPolling();
      }
      updateUI();
      saveState();
      return;
    }

    currentSourceType = 'mp3';
    if (audio.paused) {
      const promise = audio.play();
      if (promise !== undefined) {
        promise.then(() => {
          state.isPlaying = true;
          hideResumeToast();
          updateUI();
          saveState();
        }).catch(() => {
          showResumeToast();
        });
      }
    } else {
      audio.pause();
      state.isPlaying = false;
      updateUI();
      saveState();
    }
  }

  function skipNext() {
    if (!audio) initAudio();
    if (state.isShuffle) {
      state.shufflePos = (state.shufflePos + 1) % state.shuffleOrder.length;
      if (state.shufflePos === 0 && state.repeatMode === 'off') {
        if (currentSourceType === 'youtube' && ytPlayer && ytReady) ytPlayer.pauseVideo();
        else audio.pause();
        state.isPlaying = false;
        updateUI();
        return;
      }
      playTrack(state.shuffleOrder[state.shufflePos]);
    } else {
      const nextIdx = state.currentIndex + 1;
      if (nextIdx >= PLAYLIST.length) {
        if (state.repeatMode === 'off') {
          if (currentSourceType === 'youtube' && ytPlayer && ytReady) ytPlayer.pauseVideo();
          else audio.pause();
          state.isPlaying = false;
          updateUI();
          return;
        }
        playTrack(0);
      } else {
        playTrack(nextIdx);
      }
    }
  }

  function skipPrevious() {
    if (!audio) initAudio();
    if (getCurrentPlaybackTime() > 3) {
      if (currentSourceType === 'youtube' && ytPlayer && ytReady) {
        ytPlayer.seekTo(0, true);
      } else {
        audio.currentTime = 0;
      }
      return;
    }

    if (state.isShuffle) {
      state.shufflePos = (state.shufflePos - 1 + state.shuffleOrder.length) % state.shuffleOrder.length;
      playTrack(state.shuffleOrder[state.shufflePos]);
    } else {
      const prevIdx = (state.currentIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
      playTrack(prevIdx);
    }
  }

  function toggleShuffle() {
    state.isShuffle = !state.isShuffle;
    if (state.isShuffle) {
      state.shuffleOrder = generateShuffleOrder(state.currentIndex);
      state.shufflePos = 0;
    }
    updateUI();
    saveState();
  }

  function toggleRepeat() {
    if (state.repeatMode === 'all') state.repeatMode = 'one';
    else if (state.repeatMode === 'one') state.repeatMode = 'off';
    else state.repeatMode = 'all';
    updateUI();
    saveState();
  }

  function onTrackEnded() {
    if (state.repeatMode === 'one') {
      if (currentSourceType === 'youtube' && ytPlayer && ytReady) {
        ytPlayer.seekTo(0, true);
        ytPlayer.playVideo();
      } else {
        audio.currentTime = 0;
        audio.play();
      }
    } else {
      skipNext();
    }
  }

  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  function onTimeUpdate() {
    if (isSeeking || currentSourceType !== 'mp3') return;
    updateTimeDisplay();
    if (Math.floor(audio.currentTime) % 4 === 0) {
      saveState();
    }
  }

  function updateTimeDisplay() {
    const cur = getCurrentPlaybackTime();
    const dur = getCurrentDuration();
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;

    const curText = formatTime(cur);
    const durText = formatTime(dur);

    const scrubber = document.getElementById('mbScrubber');
    const scrubberFill = document.getElementById('mbScrubberFill');
    const curTimeEl = document.getElementById('mbCurrentTime');
    const durTimeEl = document.getElementById('mbTotalTime');
    const miniTimeEl = document.getElementById('mbMiniTime');

    if (scrubber && !isSeeking) scrubber.value = pct;
    if (scrubberFill) scrubberFill.style.width = pct + '%';
    if (curTimeEl) curTimeEl.textContent = curText;
    if (durTimeEl) durTimeEl.textContent = durText;
    if (miniTimeEl) miniTimeEl.textContent = curText;
  }

  // ==========================================
  // 5. INJECT CSS & UI WIDGET
  // ==========================================
  function injectStyles() {
    if (document.getElementById('musicBoxStyles')) return;
    const style = document.createElement('style');
    style.id = 'musicBoxStyles';
    style.textContent = `
      /* Music Box Keyframe Animations */
      @keyframes mb-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes mb-pulse-ring {
        0%, 100% { opacity: 0.4; transform: scale(1); }
        50% { opacity: 0.8; transform: scale(1.05); }
      }

      @keyframes mb-equalizer-1 { 0%, 100% { height: 4px; } 50% { height: 18px; } }
      @keyframes mb-equalizer-2 { 0%, 100% { height: 14px; } 50% { height: 6px; } }
      @keyframes mb-equalizer-3 { 0%, 100% { height: 8px; } 50% { height: 20px; } }
      @keyframes mb-equalizer-4 { 0%, 100% { height: 18px; } 50% { height: 10px; } }

      .mb-spinning {
        animation: mb-spin 7s linear infinite;
      }
      .mb-paused {
        animation-play-state: paused !important;
      }

      /* Animated equalizer bars */
      .mb-eq-bar {
        width: 3px;
        border-radius: 1px;
        background-color: var(--accent, #D94654);
        transition: height 0.15s ease;
      }
      .mb-eq-active .mb-eq-bar:nth-child(1) { animation: mb-equalizer-1 0.75s ease-in-out infinite; }
      .mb-eq-active .mb-eq-bar:nth-child(2) { animation: mb-equalizer-2 0.65s ease-in-out infinite; }
      .mb-eq-active .mb-eq-bar:nth-child(3) { animation: mb-equalizer-3 0.85s ease-in-out infinite; }
      .mb-eq-active .mb-eq-bar:nth-child(4) { animation: mb-equalizer-4 0.70s ease-in-out infinite; }

      /* Vinyl Grooves: concentric dark rings */
      .vinyl-record {
        background: radial-gradient(
          circle,
          #2C2C2E 0%,
          #1C1C1E 10%,
          #222224 11%,
          #141416 22%,
          #1E1E20 23%,
          #0F0F11 38%,
          #1A1A1C 39%,
          #040405 55%,
          #181818 56%,
          #040405 72%,
          #161618 73%,
          #040405 100%
        );
        box-shadow: 0 10px 28px -5px rgba(0, 0, 0, 0.85), inset 0 0 0 1px rgba(255,255,255,0.12);
      }
      .vinyl-sheen {
        background: linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 40%, rgba(255,255,255,0.06) 60%, transparent 100%);
      }

      /* Scrubber range styling */
      input[type=range].mb-range {
        -webkit-appearance: none;
        appearance: none;
        background: transparent;
        cursor: pointer;
      }
      input[type=range].mb-range::-webkit-slider-thumb {
        -webkit-appearance: none;
        height: 14px;
        width: 14px;
        border-radius: 2px;
        background: var(--accent, #D94654);
        border: 2px solid #040405;
        cursor: pointer;
        transition: transform 0.1s;
      }
      input[type=range].mb-range:hover::-webkit-slider-thumb {
        transform: scale(1.2);
      }
      input[type=range].mb-range::-moz-range-thumb {
        height: 14px;
        width: 14px;
        border-radius: 2px;
        background: var(--accent, #D94654);
        border: 2px solid #040405;
        cursor: pointer;
      }
      #mbVolumeSlider::-webkit-slider-runnable-track {
        height: 6px;
        border-radius: 2px;
        background: #2A2530;
        border: 1px solid #3A3342;
      }
      #mbVolumeSlider::-webkit-slider-thumb {
        margin-top: -5px;
      }
      #mbVolumeSlider::-moz-range-track {
        height: 6px;
        border-radius: 2px;
        background: #2A2530;
        border: 1px solid #3A3342;
      }
      @media (max-width: 639px) {
        #musicBoxRoot {
          left: 12px !important;
          right: 12px !important;
          bottom: calc(10px + env(safe-area-inset-bottom)) !important;
        }
        #mbMiniDock {
          width: 100%;
          justify-content: space-between;
          padding: 0.375rem 0.5rem;
        }
        #mbInfoClickArea {
          flex: 1 1 auto;
          min-width: 0;
          max-width: none !important;
        }
        #mbExpandedCard {
          width: 100% !important;
          max-width: 100% !important;
          max-height: calc(100dvh - 5.5rem);
          overflow-y: auto;
        }
        #mbBigVinylWrap {
          width: 7.5rem;
          height: 7.5rem;
        }
      }

      /* Solid Opaque Music Box Styles */
      #mbExpandedCard {
        background: var(--bg-surface, #0A0A0D) !important;
        background-color: var(--bg-surface, #0A0A0D) !important;
        opacity: 1 !important;
        border-color: var(--border-interactive, #46404D) !important;
        box-shadow: inset 0 0 0 2px #040405, inset 0 0 0 3px rgba(207, 201, 194, 0.12), 0 20px 48px -10px rgba(0, 0, 0, 0.94) !important;
      }
      #mbMiniDock {
        background: var(--bg-surface, #0A0A0D) !important;
        background-color: var(--bg-surface, #0A0A0D) !important;
        opacity: 1 !important;
        border-color: var(--border-interactive, #46404D) !important;
        box-shadow: inset 0 0 0 2px #040405, inset 0 0 0 3px rgba(207, 201, 194, 0.12), 0 14px 32px -6px rgba(0, 0, 0, 0.92) !important;
      }
      #mbPlaylistDrawer {
        background: var(--bg-plum, #110B0E) !important;
        background-color: var(--bg-plum, #110B0E) !important;
      }
      @media (prefers-reduced-motion: reduce) {
        .mb-spinning, .mb-eq-bar {
          animation: none !important;
        }
      }

      /* --- Navigation-flash fix ---
         #mbMiniDock and its buttons previously used "transition-all duration-300"
         (Tailwind utility), which animates EVERY property, including border-color
         and background-color. Combined with the large reflow that happens during
         SPA page swaps, this caused the :hover style to visibly "flash" for a
         few frames even when the cursor wasn't over the widget.
         Scoping the transition to only the properties that actually change,
         and using an ID selector (which outranks the Tailwind utility class),
         makes any residual state change instant/imperceptible instead of a
         glowing sweep. */
      #mbMiniDock {
        transition: background-color .15s ease, box-shadow .15s ease, border-color .15s ease;
      }
      #mbMiniNextBtn,
      #mbMiniOpenChevron {
        transition: background-color .12s ease, color .12s ease;
      }

      /* Isolates the fixed widget from layout reflow happening in <main> during
         SPA navigation, so a big innerHTML swap there can't trigger a spurious
         repaint/hover recalculation on this fixed-position element. */
      #musicBoxRoot {
        contain: layout style paint;
        transform: translateZ(0);
      }

      /* Hard guard: while a page swap is in-flight we add this class to
         #musicBoxRoot so the browser cannot register ANY pointer/hover state
         on the widget mid-transition, which is what produced the "kilatan
         cahaya" (flash) around the mini player on every navigation. */
      #musicBoxRoot.mb-nav-lock,
      #musicBoxRoot.mb-nav-lock * {
        pointer-events: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  function injectWidgetHTML() {
    if (document.getElementById('musicBoxRoot')) return;

    // Main root container
    const root = document.createElement('div');
    root.id = 'musicBoxRoot';
    root.className = 'fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 select-none font-sans text-foreground';

    root.innerHTML = `
      <div id="mbYtPlayerHost" aria-hidden="true" style="position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none;"></div>
      <!-- ================= 1. RESUME TOAST (IF AUTOPLAY BLOCKED) ================= -->
      <div id="mbResumeToast" class="hidden mb-3 transform transition-all duration-300">
        <button id="mbResumeBtn" type="button" class="flex min-h-[44px] items-center gap-2.5 rounded-[2px] border border-[var(--accent)] bg-[#0A0A0D] px-4 py-2.5 text-xs font-semibold text-[#CFC9C2] hover:bg-[#110B0E] transition-colors">
          <span class="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">PLAY</span>
          <span>Click to resume audio</span>
        </button>
      </div>

      <!-- ================= 2. COLLAPSED MINI DOCK ================= -->
      <div id="mbMiniDock" class="flex items-center gap-2.5 rounded-[2px] border border-[#46404D] p-2 pr-3 transition-all duration-200 hover:border-[#CFC9C2]" style="background: #0A0A0D !important; opacity: 1 !important;">
        
        <!-- Vinyl disc avatar (click to expand) -->
        <button id="mbExpandBtn" type="button" aria-label="Expand Music Box" class="group relative flex size-11 shrink-0 items-center justify-center rounded-full overflow-hidden">
          <div id="mbMiniVinyl" class="vinyl-record size-11 rounded-full p-2 flex items-center justify-center transition-transform group-hover:scale-105 mb-spinning mb-paused">
            <div class="vinyl-sheen absolute inset-0 rounded-full pointer-events-none"></div>
            <!-- Center label -->
            <div class="size-4 rounded-full flex items-center justify-center text-[7px] font-bold shadow-inner" style="background: var(--accent-solid, #5C0A12); color: var(--accent-fg, #FFFFFF);">
              Dv
            </div>
          </div>
          <div id="mbMiniPulse" class="absolute -inset-0.5 rounded-full border border-[var(--accent)] opacity-0 transition-opacity"></div>
        </button>

        <!-- Song info & waveform -->
        <div class="cursor-pointer max-w-[125px] sm:max-w-[165px]" id="mbInfoClickArea">
          <div class="flex items-center gap-1.5">
            <p id="mbMiniTitle" class="truncate text-sm font-semibold text-[#CFC9C2] leading-tight">
              ${PLAYLIST[state.currentIndex].title}
            </p>
          </div>
          <div class="flex items-center gap-2 mt-0.5">
            <!-- Animated equalizer bars -->
            <div id="mbMiniEq" class="flex items-end gap-0.5 h-3.5">
              <span class="mb-eq-bar h-1"></span>
              <span class="mb-eq-bar h-2"></span>
              <span class="mb-eq-bar h-3"></span>
              <span class="mb-eq-bar h-1"></span>
            </div>
            <span id="mbMiniTime" class="font-mono text-[11px] text-[#8E8891]">00:00</span>
          </div>
        </div>

        <!-- Mini Controls -->
        <div class="flex items-center gap-1 pl-1.5 border-l border-[#1F1C22]">
          <button id="mbMiniPlayBtn" type="button" aria-label="Play or pause" class="grid size-11 place-items-center rounded-[2px] transition-colors" style="background: var(--accent-solid, #5C0A12); color: var(--accent-fg, #FFFFFF);">
            <svg id="mbMiniPlayIcon" class="size-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <svg id="mbMiniPauseIcon" class="size-4 hidden" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          </button>

          <button id="mbMiniNextBtn" type="button" aria-label="Next song" class="grid size-11 place-items-center rounded-[2px] text-[#8E8891] hover:bg-[#110B0E] hover:text-[#CFC9C2] transition-colors">
            <svg class="size-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
          </button>

          <button id="mbMiniOpenChevron" type="button" aria-label="Open controls" class="grid size-11 place-items-center rounded-[2px] text-[#8E8891] hover:bg-[#110B0E] hover:text-[#CFC9C2] transition-colors">
            <svg class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/></svg>
          </button>
        </div>

      </div>

      <!-- ================= 3. EXPANDED FULL CARD ================= -->
      <div id="mbExpandedCard" class="hidden mb-2 w-[330px] sm:w-[370px] overflow-hidden rounded-[2px] border border-[#46404D] transition-all duration-200" style="background: #0A0A0D !important; opacity: 1 !important;">
        
        <!-- Header bar -->
        <div class="flex items-center justify-between border-b border-[#1F1C22] px-4 py-2.5" style="background: #110B0E !important;">
          <div class="flex items-center gap-2">
            <span class="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">SIDE B</span>
            <span class="font-mono text-[10px] uppercase tracking-[0.16em] text-[#CFC9C2]">STUDIO AUDIO</span>
          </div>
          
          <div class="flex items-center gap-1">
            <button id="mbPlaylistToggleBtn" type="button" aria-label="Toggle playlist" title="Playlist" class="grid size-11 place-items-center rounded-[2px] text-[#8E8891] hover:bg-[#0A0A0D] hover:text-[#CFC9C2] transition-colors">
              <svg class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"/></svg>
            </button>
            <button id="mbMinimizeBtn" type="button" aria-label="Minimize" class="grid size-11 place-items-center rounded-[2px] text-[#8E8891] hover:bg-[#0A0A0D] hover:text-[#CFC9C2] transition-colors">
              <svg class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
            </button>
          </div>
        </div>

        <!-- Middle: Vinyl Showcase & Track Info -->
        <div class="p-4 sm:p-6 text-center" style="background: #0A0A0D !important;">
          
          <!-- Vinyl Disc Art -->
          <div id="mbBigVinylWrap" class="relative mx-auto my-2 size-36 sm:size-40 flex items-center justify-center">
            <!-- Rotating Vinyl -->
            <div id="mbBigVinyl" class="vinyl-record relative size-full rounded-full p-4 flex items-center justify-center shadow-2xl mb-spinning mb-paused transition-transform">
              <div class="vinyl-sheen absolute inset-0 rounded-full pointer-events-none"></div>
              <!-- Vinyl Center Label -->
              <div class="size-16 rounded-full flex flex-col items-center justify-center shadow-md p-1" style="background: var(--accent-solid, #5C0A12); border: 2px solid rgba(255,255,255,0.22);">
                <span id="mbVinylCoverCode" class="text-[8px] font-bold tracking-widest uppercase" style="color: var(--accent-fg, #FFFFFF);">${(PLAYLIST[state.currentIndex] && PLAYLIST[state.currentIndex].coverCode) || 'BIMA'}</span>
                <span class="text-[6px] font-mono" style="color: var(--accent-fg, #FFFFFF); opacity: 0.85;">33 RPM</span>
                <div class="size-2 rounded-full mt-0.5" style="background: #040405;"></div>
              </div>
            </div>

            <!-- Stylized turntable arm needle -->
            <div class="pointer-events-none absolute -right-2 -top-2 w-12 h-14 origin-top-right transition-transform duration-500" id="mbTurntableArm">
              <svg class="w-full h-full drop-shadow" viewBox="0 0 50 60" fill="currentColor">
                <circle cx="45" cy="5" r="4" fill="#46404D"/>
                <path d="M45 5 L20 40 L16 52" stroke="#CFC9C2" stroke-width="2" fill="none" stroke-linecap="round" stroke-opacity="0.75"/>
                <rect x="12" y="50" width="8" height="5" rx="1" fill="#D94654"/>
              </svg>
            </div>
          </div>

          <!-- Track titles -->
          <div class="mt-4">
            <h4 id="mbFullTitle" class="text-xl font-bold text-[#CFC9C2] truncate">
              ${PLAYLIST[state.currentIndex].title}
            </h4>
            <p id="mbFullArtist" class="text-xs text-[#8E8891] mt-1">
              ${PLAYLIST[state.currentIndex].artist} &nbsp;·&nbsp; <span class="text-[var(--accent)] font-medium">${PLAYLIST[state.currentIndex].tag}</span>
            </p>
          </div>

          <!-- Progress scrubber -->
          <div class="mt-5">
            <div class="relative flex items-center">
              <div class="absolute h-1.5 w-full rounded-[2px] overflow-hidden pointer-events-none" style="background: #23212A;">
                <div id="mbScrubberFill" class="h-full rounded-[2px] w-0 transition-all" style="background: var(--accent, #D94654);"></div>
              </div>
              <input id="mbScrubber" type="range" min="0" max="100" value="0" step="0.1" class="mb-range relative z-10 w-full h-5" aria-label="Seek time" />
            </div>
            
            <div class="flex justify-between text-[11px] font-mono mt-1.5" style="color: #8E8891;">
              <span id="mbCurrentTime">00:00</span>
              <span id="mbTotalTime">00:00</span>
            </div>
          </div>

          <!-- Main Player Controls -->
          <div class="mt-4 flex items-center justify-between px-1">
            
            <button id="mbShuffleBtn" type="button" aria-label="Shuffle" title="Shuffle" class="group relative grid size-11 place-items-center rounded-[2px] transition-colors hover:bg-[#110B0E] ${state.isShuffle ? 'text-[#CFC9C2]' : 'text-[#8E8891]'}">
              <svg class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 4l4 4m0 0l-4 4m4-4H15a4 4 0 00-3.465 2M6 20l-4-4m0 0l4-4m-4 4h9a4 4 0 003.465-2M4 4h4a4 4 0 013.465 2M20 20h-4a4 4 0 01-3.465-2"/></svg>
              <span id="mbShuffleDot" class="absolute bottom-1 h-0.5 w-3 bg-[var(--accent)] ${state.isShuffle ? 'block' : 'hidden'}"></span>
            </button>

            <button id="mbPrevBtn" type="button" aria-label="Previous track" title="Previous" class="grid size-11 place-items-center rounded-[2px] text-[#CFC9C2] hover:bg-[#110B0E] transition-colors">
              <svg class="size-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
            </button>

            <button id="mbPlayBtn" type="button" aria-label="Play or pause" class="grid size-12 place-items-center rounded-[2px] transition-transform active:translate-y-[1px]" style="background: var(--accent-solid, #5C0A12); color: var(--accent-fg, #FFFFFF);">
              <svg id="mbPlayIcon" class="size-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              <svg id="mbPauseIcon" class="size-6 hidden" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            </button>

            <button id="mbNextBtn" type="button" aria-label="Next track" title="Next" class="grid size-11 place-items-center rounded-[2px] text-[#CFC9C2] hover:bg-[#110B0E] transition-colors">
              <svg class="size-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
            </button>

            <button id="mbRepeatBtn" type="button" aria-label="Repeat mode" title="Repeat" class="group relative grid size-11 place-items-center rounded-[2px] transition-colors hover:bg-[#110B0E] ${state.repeatMode !== 'off' ? 'text-[#CFC9C2]' : 'text-[#8E8891]'}">
              <svg class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              <span id="mbRepeatBadge" class="absolute top-1 right-1 flex size-3.5 items-center justify-center rounded-[2px] text-[8px] font-bold ${state.repeatMode === 'one' ? 'flex' : 'hidden'}" style="background: var(--accent-solid, #5C0A12); color: var(--accent-fg, #FFFFFF);">1</span>
            </button>

          </div>

          <!-- Bottom: Volume Bar & Mode -->
          <div class="mt-5 pt-3 flex items-center gap-3" style="border-top: 1px solid #1F1C22;">
            <button id="mbMuteBtn" type="button" aria-label="Mute or unmute" class="grid size-11 shrink-0 place-items-center rounded-[2px] transition-colors hover:bg-[#110B0E]" style="color: #8E8891;">
              <svg id="mbVolumeHighIcon" class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/></svg>
              <svg id="mbVolumeMutedIcon" class="size-4 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l4-4m0 4l-4-4"/></svg>
            </button>

            <input id="mbVolumeSlider" type="range" min="0" max="1" step="0.02" value="${state.volume}" class="mb-range w-full h-4" aria-label="Volume slider" />

            <span class="inline-flex items-center rounded-[2px] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0" style="background: #110B0E; color: #8E8891; border: 1px solid #1F1C22;">
              NONSTOP
            </span>
          </div>

        </div>

        <!-- ================= 4. SLIDE-OUT PLAYLIST DRAWER ================= -->
        <div id="mbPlaylistDrawer" class="px-5 py-4 ${state.playlistOpen ? 'block' : 'hidden'}" style="border-top: 1px solid #1F1C22; background: #110B0E !important;">
          <div class="flex items-center justify-between pb-2 mb-2" style="border-bottom: 1px solid #1F1C22;">
            <span id="mbTrackCount" class="text-xs font-mono font-bold uppercase tracking-wider" style="color: #8E8891;">Soundtracks (${PLAYLIST.length})</span>
            <span class="text-[10px] font-mono" style="color: #8E8891;">Click track to play</span>
          </div>

          <div class="space-y-1.5 max-h-64 overflow-y-auto pr-1" id="mbTrackListItems"></div>
        </div>

      </div>
    `;

    document.body.appendChild(root);
    bindWidgetEvents();
  }

  // ==========================================
  // 6. BIND WIDGET EVENTS
  // ==========================================
  function bindWidgetEvents() {
    // Resume button
    const resumeBtn = document.getElementById('mbResumeBtn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        if (!audio) initAudio();
        audio.play().then(() => {
          hideResumeToast();
          state.isPlaying = true;
          updateUI();
          saveState();
        }).catch(err => console.log(err));
      });
    }

    // Toggle expand/collapse
    const expandBtn = document.getElementById('mbExpandBtn');
    const infoClickArea = document.getElementById('mbInfoClickArea');
    const openChevron = document.getElementById('mbMiniOpenChevron');
    const minimizeBtn = document.getElementById('mbMinimizeBtn');

    const toggleExpand = () => {
      state.isExpanded = !state.isExpanded;
      updateExpandUI();
      saveState();
    };

    if (expandBtn) expandBtn.addEventListener('click', toggleExpand);
    if (infoClickArea) infoClickArea.addEventListener('click', toggleExpand);
    if (openChevron) openChevron.addEventListener('click', toggleExpand);
    if (minimizeBtn) minimizeBtn.addEventListener('click', toggleExpand);

    // Play / Pause buttons
    const miniPlayBtn = document.getElementById('mbMiniPlayBtn');
    const bigPlayBtn = document.getElementById('mbPlayBtn');
    if (miniPlayBtn) miniPlayBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlayPause(); });
    if (bigPlayBtn) bigPlayBtn.addEventListener('click', togglePlayPause);

    // Skip Next buttons
    const miniNextBtn = document.getElementById('mbMiniNextBtn');
    const nextBtn = document.getElementById('mbNextBtn');
    if (miniNextBtn) miniNextBtn.addEventListener('click', (e) => { e.stopPropagation(); skipNext(); });
    if (nextBtn) nextBtn.addEventListener('click', skipNext);

    // Skip Prev button
    const prevBtn = document.getElementById('mbPrevBtn');
    if (prevBtn) prevBtn.addEventListener('click', skipPrevious);

    // Shuffle button
    const shuffleBtn = document.getElementById('mbShuffleBtn');
    if (shuffleBtn) shuffleBtn.addEventListener('click', toggleShuffle);

    // Repeat button
    const repeatBtn = document.getElementById('mbRepeatBtn');
    if (repeatBtn) repeatBtn.addEventListener('click', toggleRepeat);

    // Playlist drawer toggle
    const playlistToggleBtn = document.getElementById('mbPlaylistToggleBtn');
    if (playlistToggleBtn) {
      playlistToggleBtn.addEventListener('click', () => {
        state.playlistOpen = !state.playlistOpen;
        const drawer = document.getElementById('mbPlaylistDrawer');
        if (drawer) drawer.classList.toggle('hidden', !state.playlistOpen);
        updatePlaylistUI();
      });
    }

    // Progress Scrubber
    const scrubber = document.getElementById('mbScrubber');
    if (scrubber) {
      scrubber.addEventListener('input', () => {
        isSeeking = true;
        const dur = getCurrentDuration();
        if (dur > 0) {
          const seekTime = (scrubber.value / 100) * dur;
          const curTimeEl = document.getElementById('mbCurrentTime');
          if (curTimeEl) curTimeEl.textContent = formatTime(seekTime);
          const fill = document.getElementById('mbScrubberFill');
          if (fill) fill.style.width = scrubber.value + '%';
        }
      });
      scrubber.addEventListener('change', () => {
        const dur = getCurrentDuration();
        if (dur > 0) {
          const seekTime = (scrubber.value / 100) * dur;
          if (currentSourceType === 'youtube' && ytPlayer && ytReady) {
            ytPlayer.seekTo(seekTime, true);
          } else if (audio) {
            audio.currentTime = seekTime;
          }
          saveState();
        }
        isSeeking = false;
      });
    }

    // Volume Slider & Mute
    const volSlider = document.getElementById('mbVolumeSlider');
    const muteBtn = document.getElementById('mbMuteBtn');

    if (volSlider) {
      volSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        state.volume = val;
        state.isMuted = val === 0;
        if (audio) {
          audio.volume = val;
          audio.muted = state.isMuted;
        }
        if (ytPlayer && ytReady && typeof ytPlayer.setVolume === 'function') {
          ytPlayer.setVolume(Math.round(val * 100));
          if (state.isMuted) ytPlayer.mute(); else ytPlayer.unMute();
        }
        updateVolumeUI();
        saveState();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        state.isMuted = !state.isMuted;
        if (audio) {
          audio.muted = state.isMuted;
          audio.volume = state.isMuted ? 0 : state.volume;
        }
        if (ytPlayer && ytReady) {
          if (state.isMuted) ytPlayer.mute(); else { ytPlayer.unMute(); ytPlayer.setVolume(Math.round(state.volume * 100)); }
        }
        updateVolumeUI();
        saveState();
      });
    }

    // Global first click listener to resume if user clicked anywhere on page
    const resumeOnAnyInteraction = () => {
      if (state.isPlaying && audio && audio.paused) {
        audio.play().then(() => {
          hideResumeToast();
          updateUI();
        }).catch(() => {});
      }
      window.removeEventListener('click', resumeOnAnyInteraction);
      window.removeEventListener('keydown', resumeOnAnyInteraction);
      window.removeEventListener('touchstart', resumeOnAnyInteraction);
    };
    window.addEventListener('click', resumeOnAnyInteraction);
    window.addEventListener('keydown', resumeOnAnyInteraction);
    window.addEventListener('touchstart', resumeOnAnyInteraction);
  }

  function showResumeToast() {
    const toast = document.getElementById('mbResumeToast');
    if (toast) toast.classList.remove('hidden');
  }

  function hideResumeToast() {
    const toast = document.getElementById('mbResumeToast');
    if (toast) toast.classList.add('hidden');
  }

  function updateExpandUI() {
    const miniDock = document.getElementById('mbMiniDock');
    const card = document.getElementById('mbExpandedCard');

    if (state.isExpanded) {
      if (miniDock) miniDock.classList.add('hidden');
      if (card) card.classList.remove('hidden');
    } else {
      if (miniDock) miniDock.classList.remove('hidden');
      if (card) card.classList.add('hidden');
    }
  }

  function updateVolumeUI() {
    const volSlider = document.getElementById('mbVolumeSlider');
    const highIcon = document.getElementById('mbVolumeHighIcon');
    const muteIcon = document.getElementById('mbVolumeMutedIcon');

    if (volSlider) volSlider.value = state.isMuted ? 0 : state.volume;
    if (highIcon) highIcon.classList.toggle('hidden', state.isMuted || state.volume === 0);
    if (muteIcon) muteIcon.classList.toggle('hidden', !state.isMuted && state.volume > 0);
  }

  function updatePlaylistUI() {
    const list = document.getElementById('mbTrackListItems');
    if (!list) return;

    list.innerHTML = PLAYLIST.map((track, idx) => {
      const isActive = idx === state.currentIndex;
      const isYt = !!extractYouTubeId(track.file);
      return `
        <button type="button" data-index="${idx}" class="mb-track-item w-full min-h-[44px] flex items-center justify-between rounded-[2px] border px-2.5 py-2 text-left transition-colors" style="${isActive ? 'background: var(--accent-solid, #5C0A12); color: var(--accent-fg, #FFFFFF); border-color: var(--accent-solid, #5C0A12);' : 'background: #0A0A0D; color: #CFC9C2; border-color: #1F1C22;'} font-weight: ${isActive ? '600' : '400'};">
          <div class="flex items-center gap-2.5 truncate">
            <span class="grid size-6 shrink-0 place-items-center rounded-[2px] text-[10px]" style="${isActive ? 'background: #040405; color: #CFC9C2;' : 'background: #110B0E; color: #8E8891;'} font-family: monospace;">
              ${isActive && state.isPlaying ? 'PLAY' : String(idx + 1).padStart(2, '0')}
            </span>
            <div class="truncate">
              <p class="truncate text-xs leading-tight">${track.title}</p>
              <p class="text-[10px]" style="color: ${isActive ? 'rgba(255,255,255,0.8)' : '#8E8891'};">${track.tag}${isYt ? ' · YT' : ''}</p>
            </div>
          </div>
          ${isActive ? '<span class="font-mono text-[10px] uppercase tracking-wider">NOW</span>' : ''}
        </button>
      `;
    }).join('');

    // Bind click events on playlist rows
    list.querySelectorAll('.mb-track-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        playTrack(idx);
      });
    });
  }

  function updateUI() {
    const track = PLAYLIST[state.currentIndex] || PLAYLIST[0] || { title: 'No Track', artist: '', tag: '', file: '', coverCode: 'SONG' };
    const isPlaying = state.isPlaying;

    // Track text
    const miniTitle = document.getElementById('mbMiniTitle');
    const fullTitle = document.getElementById('mbFullTitle');
    const fullArtist = document.getElementById('mbFullArtist');
    const coverCodeEl = document.getElementById('mbVinylCoverCode');
    const trackCountEl = document.getElementById('mbTrackCount');

    if (miniTitle) miniTitle.textContent = track.title;
    if (fullTitle) fullTitle.textContent = track.title;
    if (fullArtist) fullArtist.innerHTML = `${track.artist} &nbsp;·&nbsp; <span style="color:#C7C7C9; font-weight:500;">${track.tag}</span>`;
    if (coverCodeEl) coverCodeEl.textContent = track.coverCode || 'BIMA';
    if (trackCountEl) trackCountEl.textContent = `Soundtracks (${PLAYLIST.length})`;

    // Vinyl spinning & needle arm
    const miniVinyl = document.getElementById('mbMiniVinyl');
    const bigVinyl = document.getElementById('mbBigVinyl');
    const needleArm = document.getElementById('mbTurntableArm');
    const miniPulse = document.getElementById('mbMiniPulse');
    const miniEq = document.getElementById('mbMiniEq');

    if (miniVinyl) {
      miniVinyl.classList.toggle('mb-paused', !isPlaying);
    }
    if (bigVinyl) {
      bigVinyl.classList.toggle('mb-paused', !isPlaying);
    }
    if (needleArm) {
      needleArm.style.transform = isPlaying ? 'rotate(0deg)' : 'rotate(22deg)';
    }
    if (miniPulse) {
      miniPulse.style.opacity = isPlaying ? '1' : '0';
    }
    if (miniEq) {
      miniEq.classList.toggle('mb-eq-active', isPlaying);
    }

    // Play/Pause Icons
    const miniPlayIcon = document.getElementById('mbMiniPlayIcon');
    const miniPauseIcon = document.getElementById('mbMiniPauseIcon');
    const bigPlayIcon = document.getElementById('mbPlayIcon');
    const bigPauseIcon = document.getElementById('mbPauseIcon');

    if (miniPlayIcon) miniPlayIcon.classList.toggle('hidden', isPlaying);
    if (miniPauseIcon) miniPauseIcon.classList.toggle('hidden', !isPlaying);
    if (bigPlayIcon) bigPlayIcon.classList.toggle('hidden', isPlaying);
    if (bigPauseIcon) bigPauseIcon.classList.toggle('hidden', !isPlaying);

    // Shuffle status
    const shuffleBtn = document.getElementById('mbShuffleBtn');
    const shuffleDot = document.getElementById('mbShuffleDot');
    if (shuffleBtn) {
      shuffleBtn.style.color = state.isShuffle ? '#F2F2F0' : '#9A9A9E';
    }
    if (shuffleDot) {
      shuffleDot.classList.toggle('hidden', !state.isShuffle);
    }

    // Repeat status
    const repeatBtn = document.getElementById('mbRepeatBtn');
    const repeatBadge = document.getElementById('mbRepeatBadge');
    if (repeatBtn) {
      repeatBtn.style.color = state.repeatMode !== 'off' ? '#F2F2F0' : '#9A9A9E';
    }
    if (repeatBadge) {
      repeatBadge.classList.toggle('hidden', state.repeatMode !== 'one');
      repeatBadge.classList.toggle('flex', state.repeatMode === 'one');
    }

    updateExpandUI();
    updateVolumeUI();
    updatePlaylistUI();
    updateTimeDisplay();
  }

  // Sync playlist when updated via CMS
  function syncDynamicPlaylist(newPlaylist) {
    if (!Array.isArray(newPlaylist) || newPlaylist.length === 0) return;
    PLAYLIST = newPlaylist;
    if (state.currentIndex >= PLAYLIST.length) {
      state.currentIndex = 0;
    }
    state.shuffleOrder = generateShuffleOrder(state.currentIndex);
    updateUI();
    updatePlaylistUI();
  }

  window.addEventListener('cms:loaded', (e) => {
    if (e.detail && Array.isArray(e.detail.playlist) && e.detail.playlist.length > 0) {
      syncDynamicPlaylist(e.detail.playlist);
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'cms_draft_content' && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        if (Array.isArray(parsed.playlist) && parsed.playlist.length > 0) {
          syncDynamicPlaylist(parsed.playlist);
        }
      } catch (err) {}
    }
  });

  // ==========================================
  // 7. SEAMLESS SPA NAVIGATION ENGINE
  // ==========================================
  /**
   * Seamlessly intercepts internal link clicks to load new pages
   * without destroying the DOM or stopping the audio playback!
   */
  function isEligibleInternalLink(link) {
    if (!link) return null;
    const href = link.getAttribute('href');
    if (!href) return null;
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:') ||
      href.includes('admin.html') ||
      link.getAttribute('target') === '_blank'
    ) {
      return null;
    }
    const isHtmlLink = href.endsWith('.html') || href === './' || href === 'index.html';
    return isHtmlLink ? link.href : null;
  }

  const pageCache = new Map();
  const inFlightFetches = new Map();
  let navToken = 0;
  let wipeResetTimer = null;

  function fetchPageHtml(url) {
    const key = (url || '').split('#')[0];
    if (pageCache.has(key)) {
      return Promise.resolve(pageCache.get(key));
    }
    if (inFlightFetches.has(key)) {
      return inFlightFetches.get(key);
    }
    const promise = fetch(key)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then((text) => {
        pageCache.set(key, text);
        return text;
      })
      .finally(() => {
        inFlightFetches.delete(key);
      });
    inFlightFetches.set(key, promise);
    return promise;
  }

  function setupSeamlessNavigation() {
    const prefetchLink = (link) => {
      const targetUrl = isEligibleInternalLink(link);
      if (!targetUrl) return;
      if (getCurrentPageTarget(targetUrl) === getCurrentPageTarget(window.location.href)) return;
      fetchPageHtml(targetUrl).catch(() => {});
    };

    document.addEventListener('pointerenter', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a') : null;
      if (link) prefetchLink(link);
    }, true);

    document.addEventListener('focusin', (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a') : null;
      if (link) prefetchLink(link);
    });

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      const targetUrl = isEligibleInternalLink(link);
      if (!targetUrl) return;

      e.preventDefault();

      // Clicking the active page closes the drawer and scrolls cleanly to top without restarting transition
      if (getCurrentPageTarget(targetUrl) === getCurrentPageTarget(window.location.href)) {
        closeMobileDrawer();
        if (window.scrollY > 10) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      loadPageSeamlessly(targetUrl, true);
    });

    // Handle browser Back / Forward buttons
    window.addEventListener('popstate', () => {
      loadPageSeamlessly(window.location.href, false);
    });
  }

  function setSpaProgress(pct, opacity = 1) {
    // Progress bar disabled to eliminate glowing light effect around navigation
  }

  function getStageLabel(url) {
    const clean = (url || '').toLowerCase();
    if (clean.includes('expertise.html')) return 'NOCTURNE 02 // EXPERTISE';
    if (clean.includes('achievements.html')) return 'NOCTURNE 03 // TRACK RECORD';
    if (clean.includes('gallery.html')) return 'NOCTURNE 04 // GALLERY';
    if (clean.includes('contact.html')) return 'NOCTURNE 05 // CONTACT';
    return 'NOCTURNE 01 // BIO';
  }

  async function loadPageSeamlessly(url, pushToHistory = true) {
    const myToken = ++navToken;
    if (wipeResetTimer) {
      clearTimeout(wipeResetTimer);
      wipeResetTimer = null;
    }

    const musicBoxRoot = document.getElementById('musicBoxRoot');
    if (musicBoxRoot) musicBoxRoot.classList.add('mb-nav-lock');

    const wipe = document.getElementById('stageWipeOverlay');
    const wipeLabel = document.getElementById('stageWipeLabel');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const useStageWipe = !!(wipe && window.CMS_COMIC_FX !== false && !reducedMotion);

    try {
      const htmlPromise = fetchPageHtml(url);

      if (useStageWipe) {
        if (wipeLabel) wipeLabel.textContent = getStageLabel(url);
        wipe.classList.remove('is-entering', 'is-exiting');
        void wipe.offsetWidth;
        wipe.classList.add('is-entering');
        await new Promise(r => setTimeout(r, 350));
        if (myToken !== navToken) return;
      }

      const htmlText = await htmlPromise;
      if (myToken !== navToken) return;

      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, 'text/html');

      if (doc.title) {
        document.title = doc.title;
      }

      const newSide = doc.documentElement ? doc.documentElement.getAttribute('data-side') : null;
      if (newSide) {
        document.documentElement.setAttribute('data-side', newSide);
      }

      const newMain = doc.querySelector('main');
      const currentMain = document.querySelector('main');

      if (newMain && currentMain) {
        if (!useStageWipe) {
          currentMain.style.transition = 'opacity 0.16s ease';
          currentMain.style.opacity = '0';
          await new Promise(r => setTimeout(r, 160));
          if (myToken !== navToken) return;
        }

        if (pushToHistory) {
          window.history.pushState({ url }, '', url);
        }

        currentMain.style.transition = 'none';
        currentMain.style.opacity = useStageWipe ? '1' : '0';
        currentMain.innerHTML = newMain.innerHTML;
        currentMain.className = newMain.className;
        currentMain.id = newMain.id || 'pageMain';
      } else if (pushToHistory) {
        window.history.pushState({ url }, '', url);
      }

      updateActiveNavLinks(url);
      window.scrollTo({ top: 0, behavior: 'auto' });
      closeMobileDrawer();
      if (window.innerWidth < 640 && state.isExpanded) {
        state.isExpanded = false;
        state.playlistOpen = false;
        updateUI();
        saveState();
      }
      initCurrentPageFeatures();

      // Wait two frames behind the wipe curtain so Tailwind CDN compiles classes and layout settles cleanly
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (myToken !== navToken) return;

      if (currentMain && !useStageWipe) {
        currentMain.style.transition = 'opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
        currentMain.style.opacity = '1';
      }

      if (useStageWipe) {
        await new Promise(r => setTimeout(r, 420));
        if (myToken !== navToken) return;
        wipe.classList.remove('is-entering');
        wipe.classList.add('is-exiting');
        wipeResetTimer = setTimeout(() => {
          if (myToken === navToken) {
            wipe.classList.remove('is-exiting');
          }
          wipeResetTimer = null;
        }, 420);
      }

    } catch (err) {
      if (wipe) wipe.classList.remove('is-entering', 'is-exiting');
      console.warn('[SPA Navigation] Fetch failed, falling back to standard navigation:', err);
      saveState();
      window.location.href = url;
    } finally {
      if (musicBoxRoot && myToken === navToken) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => musicBoxRoot.classList.remove('mb-nav-lock'));
        });
      }
    }
  }

  function getCurrentPageTarget(url) {
    const cleanUrl = (url || window.location.href).split('?')[0].split('#')[0].toLowerCase();
    if (cleanUrl.includes('expertise.html')) return 'expertise.html';
    if (cleanUrl.includes('achievements.html')) return 'achievements.html';
    if (cleanUrl.includes('gallery.html')) return 'gallery.html';
    if (cleanUrl.includes('contact.html')) return 'contact.html';
    return 'bio.html';
  }

  function updateActiveNavLinks(url) {
    const currentTarget = getCurrentPageTarget(url);

    // 1. Desktop Nav Links (inside desktop navigation container)
    const desktopNav = document.querySelector('header nav.lg\\:flex, header nav.hidden');
    if (desktopNav) {
      const desktopLinks = desktopNav.querySelectorAll('a');
      desktopLinks.forEach(a => {
        const href = a.getAttribute('href');
        if (!href) return;
        const linkTarget = getCurrentPageTarget(href);
        const isTarget = linkTarget === currentTarget;

        // Base layout classes never change (already compiled by Tailwind on
        // first load); only the plain-CSS "is-active" class toggles, so no
        // new utility combination ever needs runtime compilation here.
        a.className = 'nav-link group relative text-sm';
        a.classList.toggle('is-active', isTarget);
      });
    }

    // 2. Mobile Drawer Nav Links
    const mobileLinks = document.querySelectorAll('#mobileDrawer nav a');
    mobileLinks.forEach(a => {
      const href = a.getAttribute('href');
      if (!href) return;
      if (a.classList.contains('mobile-cta')) {
        return;
      }
      const linkTarget = getCurrentPageTarget(href);
      const isTarget = linkTarget === currentTarget;

      if (isTarget) {
        a.className = 'min-h-[44px] flex items-center rounded-none px-3 py-2.5 text-base font-semibold bg-[#110B0E] text-[#CFC9C2] border-2 border-[var(--accent)]';
      } else {
        a.className = 'min-h-[44px] flex items-center rounded-none border-2 border-transparent px-3 py-2.5 text-base text-[#8E8891] hover:bg-[#0A0A0D] hover:text-[#CFC9C2]';
      }
    });
  }

  function closeMobileDrawer() {
    const mobileDrawer = document.getElementById('mobileDrawer');
    const menuBtn = document.getElementById('menuBtn');
    const hamburgerIcon = document.getElementById('hamburgerIcon');
    const closeIcon = document.getElementById('closeIcon');
    if (mobileDrawer) {
      mobileDrawer.classList.add('max-h-0', 'opacity-0');
      mobileDrawer.classList.remove('max-h-[30rem]', 'opacity-100');
      mobileDrawer.dataset.open = 'false';
    }
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (hamburgerIcon) hamburgerIcon.classList.remove('hidden');
    if (closeIcon) closeIcon.classList.add('hidden');
  }

  // ==========================================
  // 8. PAGE-SPECIFIC INITIALIZERS (AFTER SWAP)
  // ==========================================
  function initCurrentPageFeatures() {
    // 1. Mobile Menu re-binding
    const menuBtn = document.getElementById('menuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const hamburgerIcon = document.getElementById('hamburgerIcon');
    const closeIcon = document.getElementById('closeIcon');
    if (menuBtn && mobileDrawer && !menuBtn._hasHandler) {
      menuBtn._hasHandler = true;
      menuBtn.addEventListener('click', () => {
        const isOpen = mobileDrawer.dataset.open === 'true';
        if (!isOpen) {
          if (state.isExpanded) {
            state.isExpanded = false;
            state.playlistOpen = false;
            updateUI();
            saveState();
          }
          mobileDrawer.classList.remove('max-h-0', 'opacity-0');
          mobileDrawer.classList.add('max-h-[30rem]', 'opacity-100');
          mobileDrawer.dataset.open = 'true';
          menuBtn.setAttribute('aria-expanded', 'true');
          if (hamburgerIcon) hamburgerIcon.classList.add('hidden');
          if (closeIcon) closeIcon.classList.remove('hidden');
        } else {
          closeMobileDrawer();
        }
      });
    }

    // 2. Scroll Reveals (show above-the-fold items immediately, observe below-the-fold items)
    if (window._activeRevealObserver) {
      window._activeRevealObserver.disconnect();
      window._activeRevealObserver = null;
    }
    const reveals = document.querySelectorAll('.reveal');
    const belowFold = [];
    const foldLimit = window.innerHeight * 0.92;
    reveals.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      if (el.getBoundingClientRect().top < foldLimit) {
        el.classList.add('is-visible');
      } else {
        belowFold.push(el);
      }
    });
    if (belowFold.length > 0) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            entry.target.style.transitionDelay = `${Math.min(index * 40, 200)}ms`;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });
      belowFold.forEach(el => revealObserver.observe(el));
      window._activeRevealObserver = revealObserver;
    }

    // 3. Stat counters (Overview page: bio.html / index.html)
    const counters = document.querySelectorAll('.counter');
    if (counters.length > 0) {
      let counted = false;
      const countObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !counted) {
            counted = true;
            counters.forEach(c => {
              const target = +c.getAttribute('data-target');
              let current = 0;
              const inc = target / 50;
              const timer = setInterval(() => {
                current += inc;
                if (current >= target) {
                  c.textContent = target;
                  clearInterval(timer);
                } else {
                  c.textContent = Math.round(current);
                }
              }, 25);
            });
            countObserver.disconnect();
          }
        });
      }, { threshold: 0.2 });
      counters.forEach(c => countObserver.observe(c));
    }

    // 3.2 Bio Portrait: Monochrome -> Color Ink-Bleed Reveal on Press
    const portraitToggle = document.getElementById('bioPortraitToggle');
    if (portraitToggle && !portraitToggle._hasBleedHandler) {
      portraitToggle._hasBleedHandler = true;
      const colorImg = document.getElementById('bioPortraitColor');
      const bwImg = document.getElementById('bioPortraitBw');
      const railTextEl = document.getElementById('bioFilmRailText');

      const syncBwSrc = () => {
        if (colorImg && bwImg) {
          const nextSrc = colorImg.getAttribute('src') || '';
          if (nextSrc && bwImg.getAttribute('src') !== nextSrc) {
            bwImg.setAttribute('src', nextSrc);
          }
        }
      };
      syncBwSrc();

      if (colorImg && typeof MutationObserver === 'function') {
        const srcObserver = new MutationObserver(syncBwSrc);
        srcObserver.observe(colorImg, { attributes: true, attributeFilter: ['src'] });
      }

      let isColor = false;
      let bleedProgress = 0;
      let bleedRaf = null;

      const applyBleedFrame = (progress, pctX, pctY) => {
        if (!bwImg) return;
        const p = Math.max(0, Math.min(1, progress));
        if (p <= 0.001) {
          bwImg.style.opacity = '1';
          bwImg.style.webkitMaskImage = '';
          bwImg.style.maskImage = '';
          return;
        }
        if (p >= 0.999) {
          bwImg.style.opacity = '0';
          bwImg.style.webkitMaskImage = '';
          bwImg.style.maskImage = '';
          return;
        }
        const holeEnd = p * 148;
        const edgeEnd = Math.min(165, holeEnd + 28);
        const maskVal = `radial-gradient(circle at ${pctX}% ${pctY}%, transparent 0%, transparent ${holeEnd.toFixed(1)}%, #000 ${edgeEnd.toFixed(1)}%, #000 100%)`;
        bwImg.style.opacity = (1 - p * 0.65).toFixed(3);
        bwImg.style.webkitMaskImage = maskVal;
        bwImg.style.maskImage = maskVal;
      };

      const triggerBleedToggle = (clientX, clientY) => {
        const rect = portraitToggle.getBoundingClientRect();
        const pctX = (typeof clientX === 'number' && rect.width > 0)
          ? Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
          : 50;
        const pctY = (typeof clientY === 'number' && rect.height > 0)
          ? Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100))
          : 42;

        isColor = !isColor;
        portraitToggle.setAttribute('aria-pressed', String(isColor));
        portraitToggle.classList.toggle('is-color-active', isColor);
        if (railTextEl) {
          railTextEl.textContent = isColor ? 'NEG.05A ◈ COLOR' : 'NEG.05A ◈ MONO';
        }
        if (typeof window.triggerComicPop === 'function') {
          const popX = typeof clientX === 'number' ? clientX : rect.left + rect.width / 2;
          const popY = typeof clientY === 'number' ? clientY : rect.top + 32;
          window.triggerComicPop(popX, popY, isColor ? 'DEVELOPED!' : 'MONO!', !isColor);
        }

        if (bleedRaf) {
          cancelAnimationFrame(bleedRaf);
          bleedRaf = null;
        }

        const startP = bleedProgress;
        const targetP = isColor ? 1 : 0;
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion || !bwImg) {
          bleedProgress = targetP;
          applyBleedFrame(targetP, pctX, pctY);
          return;
        }

        const duration = 820;
        const t0 = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          bleedProgress = startP + (targetP - startP) * eased;
          applyBleedFrame(bleedProgress, pctX, pctY);
          if (t < 1) {
            bleedRaf = requestAnimationFrame(step);
          } else {
            bleedRaf = null;
            bleedProgress = targetP;
            applyBleedFrame(targetP, pctX, pctY);
          }
        };
        bleedRaf = requestAnimationFrame(step);
      };

      portraitToggle.addEventListener('click', (e) => {
        triggerBleedToggle(e.clientX, e.clientY);
      });
      portraitToggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerBleedToggle(null, null);
        }
      });
    }

    // 3.5 Expertise: Slim Shuffled Scratch Cards (deranged order per visit)
    const scratchGridEl = document.getElementById('expertiseScratchGrid') || document.querySelector('[data-cms-list="expertise.domains"]');
    if (scratchGridEl || window.location.pathname.includes('expertise.html')) {
      const escExpHtml = (val) => String(val === undefined || val === null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

      const defaultDomains = [
        {
          id: 'accounting-finance',
          title: 'Accounting & Finance',
          description: 'Foundation in core accounting processes: from recording transactions to preparing organized financial reports and verifying expense documentation.',
          skills: [
            'Financial recording & reporting',
            'Expense verification',
            'Data reconciliation',
            'Document organization & archiving'
          ]
        },
        {
          id: 'technical-skills',
          title: 'Technical Skills',
          description: 'Hands-on with spreadsheets, ERP platforms, and basic programming to support accurate, efficient, and consistent financial data processing.',
          skills: [
            'Microsoft Excel (data entry, formulas, data organization)',
            'ERP Systems',
            'Basic Programming (SQL / Python / simple logic)',
            'Data import/export & system consistency'
          ]
        },
        {
          id: 'soft-skills',
          title: 'Soft Skills',
          description: 'Detail-oriented and deadline-driven, with strong communication habits developed through team collaboration during coursework and projects.',
          skills: [
            'Attention to detail',
            'Time management & deadline-oriented',
            'Communication & teamwork',
            'Organized documentation'
          ]
        },
        {
          id: 'coursework',
          title: 'Coursework',
          description: 'Relevant academic coursework covering the full accounting cycle, information systems, and business process integration through ERP.',
          skills: [
            'Financial Accounting',
            'Accounting Information Systems',
            'Cost Accounting',
            'Database Systems',
            'Business Process & ERP'
          ]
        }
      ];

      const STORAGE_KEY = 'expertise_last_order';
      let visitOrderKeys = null;

      function getDomainKey(item, idx) {
        return String((item && (item.id || item.title)) || idx).trim().toLowerCase();
      }

      function derangeDomains(items) {
        const list = Array.isArray(items) ? items.slice() : [];
        const n = list.length;
        if (n <= 1) return list;

        const keyToItem = new Map();
        const itemKeys = list.map((it, idx) => {
          const k = getDomainKey(it, idx);
          keyToItem.set(k, it);
          return k;
        });

        // Preserve order during async CMS re-render within the SAME page visit
        if (Array.isArray(visitOrderKeys) && visitOrderKeys.length === n) {
          const sameSet = visitOrderKeys.every((k) => keyToItem.has(k));
          if (sameSet) {
            return visitOrderKeys.map((k) => keyToItem.get(k));
          }
        }

        let prevKeys = null;
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length === n && parsed.every((k) => keyToItem.has(k))) {
              prevKeys = parsed;
            }
          }
        } catch (e) {}

        const baseline = prevKeys || itemKeys;
        let chosen = null;

        for (let attempt = 0; attempt < 40; attempt++) {
          const candidate = list.slice();
          for (let i = candidate.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
          }
          const isDeranged = candidate.every((item, idx) => getDomainKey(item, idx) !== baseline[idx]);
          if (isDeranged) {
            chosen = candidate;
            break;
          }
        }

        if (!chosen) {
          const baselineItems = baseline.map((k) => keyToItem.get(k));
          let shift = 1 + Math.floor(Math.random() * (n - 1));
          let rotated = baselineItems.map((_, idx) => baselineItems[(idx + shift) % n]);
          if (!rotated.every((item, idx) => getDomainKey(item, idx) !== baseline[idx])) {
            rotated = baselineItems.map((_, idx) => baselineItems[(idx + 1) % n]);
          }
          chosen = rotated;
        }

        visitOrderKeys = chosen.map((item, idx) => getDomainKey(item, idx));
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(visitOrderKeys));
        } catch (e) {}

        return chosen;
      }

      function updateScratchStatus() {
        const grid = document.getElementById('expertiseScratchGrid') || document.querySelector('[data-cms-list="expertise.domains"]');
        const statusEl = document.getElementById('scratchStatus');
        if (!grid || !statusEl) return;
        const cards = grid.querySelectorAll('.scratch-card');
        const revealedCount = grid.querySelectorAll('.scratch-card.is-revealed').length;
        statusEl.textContent = `${revealedCount} / ${cards.length} REVEALED`;
      }

      function paintFoil(canvas, slotNum) {
        const parent = canvas && canvas.parentElement;
        if (!parent) return false;
        const rect = parent.getBoundingClientRect();
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (w < 10 || h < 10) return false;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);

        const ctx = canvas.getContext('2d');
        if (!ctx) return false;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';

        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0.0, '#28242E');
        grad.addColorStop(0.22, '#403A48');
        grad.addColorStop(0.46, '#1D1A22');
        grad.addColorStop(0.68, '#36313E');
        grad.addColorStop(0.86, '#17141B');
        grad.addColorStop(1.0, '#2D2834');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Specular tarnished-pewter sheen band across upper diagonal
        const glare = ctx.createLinearGradient(0, 0, w * 0.85, h * 0.6);
        glare.addColorStop(0.0, 'rgba(207, 201, 194, 0)');
        glare.addColorStop(0.45, 'rgba(207, 201, 194, 0.08)');
        glare.addColorStop(0.7, 'rgba(207, 201, 194, 0)');
        ctx.fillStyle = glare;
        ctx.fillRect(0, 0, w, h);

        // Brushed diagonal pewter-obsidian striations
        ctx.lineWidth = 1;
        for (let x = -h; x < w + h; x += 7) {
          ctx.strokeStyle = x % 14 === 0 ? 'rgba(207, 201, 194, 0.1)' : 'rgba(6, 6, 9, 0.28)';
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + h, h);
          ctx.stroke();
        }

        // Deterministic tarnished silver-ash micro-specks
        let seed = (slotNum * 997 + 131) % 2147483647;
        for (let i = 0; i < 140; i++) {
          seed = (seed * 16807) % 2147483647;
          const sx = (seed % Math.max(1, w));
          seed = (seed * 16807) % 2147483647;
          const sy = (seed % Math.max(1, h));
          ctx.fillStyle = i % 2 === 0 ? 'rgba(207, 201, 194, 0.18)' : 'rgba(12, 10, 16, 0.32)';
          ctx.fillRect(sx, sy, 1.5, 1.5);
        }

        // Outer dark border + inner gothic accent border
        const accentHex = slotNum % 2 === 1 ? 'rgba(217, 70, 84, 0.5)' : 'rgba(158, 151, 166, 0.45)';
        ctx.strokeStyle = 'rgba(4, 4, 5, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(6, 6, Math.max(0, w - 12), Math.max(0, h - 12));
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(10, 10, Math.max(0, w - 20), Math.max(0, h - 20));

        // Slot header labels (crisp pale ash on tarnished obsidian-pewter foil)
        const slotLabel = `SLOT ${String(slotNum).padStart(2, '0')}`;
        ctx.fillStyle = '#E4DFD9';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(slotLabel, 18, 18);

        ctx.fillStyle = slotNum % 2 === 1 ? '#D94654' : '#CFC9C2';
        ctx.font = '12px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillText('❖', w - 18, 16);

        // Center etched obsidian seal badge
        const cx = w / 2;
        const cy = h / 2;
        ctx.fillStyle = '#08080A';
        ctx.fillRect(cx - 66, cy - 37, 132, 74);
        ctx.strokeStyle = '#040405';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 66, cy - 37, 132, 74);
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - 62, cy - 33, 124, 66);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = slotNum % 2 === 1 ? '#D94654' : '#9E97A6';
        ctx.font = '14px Georgia, serif';
        ctx.fillText('❖', cx, cy - 18);

        ctx.fillStyle = '#CFC9C2';
        ctx.font = '700 12px "Cinzel", Georgia, serif';
        ctx.fillText('SCRATCH', cx, cy + 2);
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#9E97A6';
        ctx.fillText('TO UNVEIL', cx, cy + 20);

        // Bottom caption
        ctx.fillStyle = '#E4DFD9';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textBaseline = 'bottom';
        ctx.fillText('RUB FOIL WITH CURSOR', cx, h - 18);

        return true;
      }

      function attachScratchInteraction(cardEl, canvas, slotNum) {
        let isDrawing = false;
        let lastPt = null;
        let moveCount = 0;
        let revealed = false;

        function completeReveal(originX, originY) {
          if (revealed) return;
          revealed = true;
          cardEl.classList.add('is-revealed');
          cardEl.classList.remove('is-scratching');
          cardEl.setAttribute('aria-pressed', 'true');
          updateScratchStatus();
          if (typeof window.triggerComicPop === 'function') {
            let x = originX;
            let y = originY;
            if (!x && !y) {
              const r = cardEl.getBoundingClientRect();
              x = r.left + r.width / 2;
              y = r.top + 28;
            }
            window.triggerComicPop(x, y, 'UNVEIL!', slotNum % 2 === 0);
          }
        }

        function scratchAt(x, y) {
          if (revealed) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          ctx.save();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalCompositeOperation = 'destination-out';

          if (!lastPt) {
            lastPt = { x, y };
          }
          const dx = x - lastPt.x;
          const dy = y - lastPt.y;
          const dist = Math.hypot(dx, dy);
          const steps = Math.max(1, Math.ceil(dist / 6));

          for (let s = 0; s <= steps; s++) {
            const px = lastPt.x + (dx * s) / steps;
            const py = lastPt.y + (dy * s) / steps;
            ctx.beginPath();
            ctx.arc(px, py, 24, 0, Math.PI * 2);
            ctx.fill();

            // Flaky coin-scratch edge specks
            ctx.beginPath();
            ctx.arc(px + (Math.random() - 0.5) * 26, py + (Math.random() - 0.5) * 26, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(px + (Math.random() - 0.5) * 26, py + (Math.random() - 0.5) * 26, 6, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          lastPt = { x, y };
        }

        function checkRevealProgress(originX, originY) {
          if (revealed || canvas.width < 4 || canvas.height < 4) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          try {
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            const stride = 16 * 4;
            let total = 0;
            let cleared = 0;
            for (let i = 3; i < data.length; i += stride) {
              total++;
              if (data[i] < 40) cleared++;
            }
            if (total > 0 && cleared / total >= 0.42) {
              completeReveal(originX, originY);
            }
          } catch (e) {}
        }

        function getLocalCoords(evt) {
          const r = canvas.getBoundingClientRect();
          return {
            x: evt.clientX - r.left,
            y: evt.clientY - r.top
          };
        }

        canvas.addEventListener('pointerdown', (e) => {
          if (revealed) return;
          e.preventDefault();
          isDrawing = true;
          moveCount = 0;
          lastPt = null;
          cardEl.classList.add('is-scratching');
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch (err) {}
          const pt = getLocalCoords(e);
          scratchAt(pt.x, pt.y);
          checkRevealProgress(e.clientX, e.clientY);
        });

        canvas.addEventListener('pointermove', (e) => {
          if (!isDrawing || revealed) return;
          e.preventDefault();
          const pt = getLocalCoords(e);
          scratchAt(pt.x, pt.y);
          moveCount++;
          if (moveCount % 6 === 0) {
            checkRevealProgress(e.clientX, e.clientY);
          }
        });

        const endStroke = (e) => {
          if (!isDrawing) return;
          isDrawing = false;
          lastPt = null;
          cardEl.classList.remove('is-scratching');
          checkRevealProgress(e && e.clientX, e && e.clientY);
        };

        canvas.addEventListener('pointerup', endStroke);
        canvas.addEventListener('pointercancel', endStroke);

        cardEl.addEventListener('keydown', (e) => {
          if (!revealed && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            completeReveal();
          }
        });

        cardEl._isRevealed = () => revealed;
        cardEl._paintFoil = () => {
          if (revealed) return;
          paintFoil(canvas, slotNum);
        };
        cardEl._reveal = () => completeReveal();
        cardEl._reset = () => {
          revealed = false;
          isDrawing = false;
          lastPt = null;
          cardEl.classList.remove('is-revealed', 'is-scratching');
          cardEl.setAttribute('aria-pressed', 'false');
          paintFoil(canvas, slotNum);
        };
      }

      window.renderExpertiseScratchDeck = function (domains) {
        const grid = document.getElementById('expertiseScratchGrid') || document.querySelector('[data-cms-list="expertise.domains"]');
        if (!grid) return;

        const source = Array.isArray(domains) && domains.length ? domains : defaultDomains;
        const ordered = derangeDomains(source);

        grid.innerHTML = ordered.map((dom, i) => {
          const slotNum = i + 1;
          const numStr = String(slotNum).padStart(2, '0');
          const title = escExpHtml(dom.title || 'Domain');
          const desc = escExpHtml(dom.description || '');
          const skillsHtml = (dom.skills || []).map((s) => `
            <li class="flex items-start gap-2 text-[#CFC9C2]">
              <span class="mt-1.5 size-1 shrink-0 bg-[var(--accent)]"></span>
              <span>${escExpHtml(s)}</span>
            </li>
          `).join('');

          return `
            <div class="scratch-card" tabindex="0" role="button" aria-pressed="false" aria-label="Scratch card slot ${numStr}. Press Enter or rub foil to reveal domain.">
              <div class="scratch-content">
                <div>
                  <div class="flex items-center justify-between border-b border-[#1F1C22] pb-2.5">
                    <span class="font-arcade-score text-[9px] text-[var(--accent)]">SLOT ${numStr}</span>
                    <span class="font-mono text-[10px] uppercase tracking-widest text-[var(--accent-alt)]">UNVEILED ❖</span>
                  </div>
                  <h3 class="mt-3.5 font-display text-base font-bold text-[#CFC9C2] leading-snug">${title}</h3>
                  <p class="mt-1.5 text-xs leading-relaxed text-[#8E8891]">
                    ${desc}
                  </p>
                </div>
                <ul class="mt-4 space-y-1.5 border-t border-[#1F1C22] pt-3 text-xs">
                  ${skillsHtml}
                </ul>
              </div>
              <canvas class="scratch-canvas" aria-hidden="true"></canvas>
            </div>
          `;
        }).join('');

        if (window._expertiseResizeObserver) {
          window._expertiseResizeObserver.disconnect();
          window._expertiseResizeObserver = null;
        }

        const cards = Array.from(grid.querySelectorAll('.scratch-card'));
        cards.forEach((cardEl, idx) => {
          const canvas = cardEl.querySelector('.scratch-canvas');
          if (canvas) {
            attachScratchInteraction(cardEl, canvas, idx + 1);
          }
        });

        updateScratchStatus();

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            cards.forEach((cardEl) => {
              if (cardEl._paintFoil) cardEl._paintFoil();
            });
          });
        });

        if (typeof ResizeObserver === 'function') {
          const ro = new ResizeObserver(() => {
            cards.forEach((cardEl) => {
              if (cardEl._isRevealed && !cardEl._isRevealed() && cardEl._paintFoil) {
                cardEl._paintFoil();
              }
            });
          });
          cards.forEach((cardEl) => ro.observe(cardEl));
          window._expertiseResizeObserver = ro;
        }
      };

      window.revealAllExpertiseCards = function () {
        const grid = document.getElementById('expertiseScratchGrid') || document.querySelector('[data-cms-list="expertise.domains"]');
        if (!grid) return;
        grid.querySelectorAll('.scratch-card').forEach((cardEl) => {
          if (cardEl._reveal) cardEl._reveal();
        });
        updateScratchStatus();
      };

      window.resetExpertiseFoil = function () {
        const grid = document.getElementById('expertiseScratchGrid') || document.querySelector('[data-cms-list="expertise.domains"]');
        if (!grid) return;
        grid.querySelectorAll('.scratch-card').forEach((cardEl) => {
          if (cardEl._reset) cardEl._reset();
        });
        updateScratchStatus();
      };

      if (window.CMS && window.CMS_DATA && window.CMS_DATA.expertise && Array.isArray(window.CMS_DATA.expertise.domains)) {
        window.renderExpertiseScratchDeck(window.CMS_DATA.expertise.domains);
      } else {
        window.renderExpertiseScratchDeck(window.CMS_EXPERTISE_DOMAINS || defaultDomains);
      }
    }

    // 4. Achievements: Roguelike 3-Card Power-Up Poker Draft + Inspector Modal
    const rogueHandEl = document.getElementById('rogueCardHand');
    const rogueTableEl = document.getElementById('rogueDraftTable');
    if (rogueHandEl || rogueTableEl || window.location.pathname.includes('achievements.html')) {
      const escRogueHtml = (val) => String(val === undefined || val === null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

      const defaultAchievements = [
        {
          id: 'item-1',
          category: 'Competition',
          badge: 'Finalist',
          title: 'National Youth Accounting Competition “ACCOUNTANT 2026”',
          organizer: 'Ikatan Akuntan Indonesia (IAI Muda Malang Raya)',
          period: 'January - February 2026',
          description: 'Selected as a national finalist after multiple qualifying rounds covering financial accounting theory, case analysis, and applied reporting under time pressure.'
        },
        {
          id: 'item-2',
          category: 'Competition',
          badge: '3rd Place',
          title: 'Dexagon War Competition (CONNECTION 2025)',
          organizer: 'Himpunan Mahasiswa Akuntansi, Politeknik Negeri Semarang',
          period: 'November 2025',
          description: 'Placed third in a multi-stage accounting and business simulation contest judged on accuracy, speed, and the clarity of the final reporting output.'
        },
        {
          id: 'item-3',
          category: 'Competition',
          badge: '3rd Place',
          title: 'Accounting Quiz Competition (Cerdas Cermat Akuntansi / CCA 2025)',
          organizer: 'Himpunan Mahasiswa Akuntansi, Politeknik Negeri Semarang',
          period: 'November 2025',
          description: 'Team-based rapid-response quiz across financial accounting, cost accounting, and accounting information systems fundamentals.'
        },
        {
          id: 'item-4',
          category: 'Training',
          badge: 'Score 600',
          title: 'TOEIC: Test of English for International Communication',
          organizer: 'ETS',
          period: 'Certification',
          description: 'Certified intermediate English proficiency for professional and workplace communication contexts.'
        }
      ];

      let activeCategory = 'All';
      let collectionCategory = 'All';
      let handIds = [];
      let modalCardId = null;
      let modalSource = 'hand';

      function getPowerUpIconSvg(iconKey, sizeClass) {
        const cls = `poker-art-icon ${sizeClass || 'size-20'}`;
        if (iconKey === 'trophy') {
          // Obsidian & Crimson Chalice (16-bit gothic relic)
          return `<svg class="${cls}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="3" width="12" height="2" fill="#CFC9C2"/><rect x="4" y="5" width="2" height="5" fill="#9E97A6"/><rect x="18" y="5" width="2" height="5" fill="#9E97A6"/><rect x="6" y="5" width="12" height="6" fill="#5C0A12"/><rect x="8" y="6" width="8" height="3" fill="#D94654"/><rect x="7" y="11" width="10" height="2" fill="#232028"/><rect x="10" y="13" width="4" height="4" fill="#9E97A6"/><rect x="8" y="17" width="8" height="2" fill="#46404D"/><rect x="6" y="19" width="12" height="2" fill="#CFC9C2"/></svg>`;
        }
        if (iconKey === 'swords') {
          // Twin Nocturne Crescent Daggers (diagonal blades without crossguards)
          return `<svg class="${cls}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="4" width="3" height="3" fill="#CFC9C2"/><rect x="6" y="6" width="3" height="3" fill="#CFC9C2"/><rect x="8" y="8" width="3" height="3" fill="#9E97A6"/><rect x="17" y="4" width="3" height="3" fill="#CFC9C2"/><rect x="15" y="6" width="3" height="3" fill="#CFC9C2"/><rect x="13" y="8" width="3" height="3" fill="#9E97A6"/><rect x="10" y="10" width="4" height="4" fill="#D94654"/><rect x="8" y="13" width="3" height="3" fill="#46404D"/><rect x="13" y="13" width="3" height="3" fill="#46404D"/><rect x="6" y="15" width="3" height="3" fill="#232028"/><rect x="15" y="15" width="3" height="3" fill="#232028"/><rect x="4" y="17" width="3" height="3" fill="#5C0A12"/><rect x="17" y="17" width="3" height="3" fill="#5C0A12"/></svg>`;
        }
        if (iconKey === 'bolt') {
          // Shattered Crimson Amp-Lightning Shard
          return `<svg class="${cls}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="12" y="2" width="4" height="3" fill="#CFC9C2"/><rect x="10" y="5" width="5" height="3" fill="#9E97A6"/><rect x="8" y="8" width="6" height="3" fill="#D94654"/><rect x="6" y="11" width="12" height="2" fill="#CFC9C2"/><rect x="10" y="13" width="6" height="3" fill="#D94654"/><rect x="9" y="16" width="5" height="3" fill="#5C0A12"/><rect x="8" y="19" width="4" height="3" fill="#9E97A6"/></svg>`;
        }
        if (iconKey === 'crown') {
          // Blackened Thorn Diadem
          return `<svg class="${cls}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="6" width="2" height="2" fill="#D94654"/><rect x="11" y="4" width="2" height="2" fill="#CFC9C2"/><rect x="18" y="6" width="2" height="2" fill="#D94654"/><rect x="4" y="8" width="3" height="8" fill="#9E97A6"/><rect x="10" y="6" width="4" height="10" fill="#CFC9C2"/><rect x="17" y="8" width="3" height="8" fill="#9E97A6"/><rect x="7" y="11" width="3" height="5" fill="#17141C"/><rect x="14" y="11" width="3" height="5" fill="#17141C"/><rect x="4" y="16" width="16" height="3" fill="#5C0A12"/><rect x="6" y="14" width="2" height="2" fill="#D94654"/><rect x="11" y="14" width="2" height="2" fill="#D94654"/><rect x="16" y="14" width="2" height="2" fill="#D94654"/></svg>`;
        }
        // Nocturne Lyric Grimoire with crimson diamond wax seal
        return `<svg class="${cls}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="4" width="12" height="2" fill="#CFC9C2"/><rect x="5" y="6" width="14" height="11" fill="#110B0E"/><rect x="5" y="6" width="2" height="11" fill="#9E97A6"/><rect x="17" y="6" width="2" height="11" fill="#9E97A6"/><rect x="8" y="8" width="8" height="2" fill="#9E97A6"/><rect x="8" y="11" width="6" height="2" fill="#8E8891"/><rect x="6" y="17" width="12" height="2" fill="#CFC9C2"/><rect x="14" y="14" width="4" height="4" fill="#D94654"/><rect x="15" y="18" width="2" height="3" fill="#5C0A12"/></svg>`;
      }

      function getCardMeta(item, cardIdx) {
        const badgeText = String(item.badge || '').toLowerCase();
        const titleText = String(item.title || '').toLowerCase();
        const catText = String(item.category || '').toLowerCase();
        const suits = ['♠', '♦', '◈', '♥'];
        const suit = suits[cardIdx % suits.length];

        let rarity = 'rare';
        let perk = '◈ Verified Credential';
        let icon = 'scroll';

        if (catText === 'training' || badgeText.includes('score') || titleText.includes('toeic')) {
          rarity = 'rare';
          perk = '◈ Global Workplace Fluency';
          icon = 'scroll';
        } else if (badgeText.includes('finalist') || badgeText.includes('1st') || /\bnational\b/.test(titleText)) {
          rarity = 'legendary';
          perk = '◈ National Case Analysis';
          icon = 'trophy';
        } else if (titleText.includes('quiz') || titleText.includes('cerdas') || titleText.includes('cca')) {
          rarity = 'epic';
          perk = '◈ Rapid Accounting Recall';
          icon = 'bolt';
        } else if (badgeText.includes('3rd') || badgeText.includes('2nd') || titleText.includes('war') || catText === 'competition') {
          rarity = 'epic';
          perk = '◈ Accuracy & Speed Buff';
          icon = 'swords';
        }

        const shortTitle = (item.title || 'Card').split('(')[0].trim();
        return { rarity, suit, perk, icon, shortTitle };
      }

      function getBonusCard() {
        const intern = (window.CMS_DATA && window.CMS_DATA.achievements && window.CMS_DATA.achievements.internship) || {};
        return {
          cardId: '__bonus__',
          cardNum: 0,
          codeLabel: '★',
          isBonus: true,
          rarity: 'bonus',
          suit: '★',
          icon: 'crown',
          perk: '◈ Open Challenger Slot',
          category: 'Open Challenger',
          badge: 'OPEN',
          title: intern.title || 'Internship experience',
          shortTitle: 'Internship',
          organizer: 'Finance, Accounting & Data Reconciliation',
          period: 'Open Now',
          description: intern.description || 'Currently seeking a placement in finance, accounting operations, or data reconciliation, ideally with an organization focused on sustainability and social impact.',
          ctaLink: intern.ctaLink || 'contact.html'
        };
      }

      function getAllCards() {
        const raw = Array.isArray(window.CMS_ACHIEVEMENTS) ? window.CMS_ACHIEVEMENTS : defaultAchievements;
        const baseCards = raw.map((item, idx) => {
          const meta = getCardMeta(item, idx);
          return {
            ...item,
            cardId: String((item && item.id) || 'item-' + idx),
            cardNum: idx + 1,
            codeLabel: String(idx + 1).padStart(2, '0'),
            isBonus: false,
            rarity: meta.rarity,
            suit: meta.suit,
            icon: meta.icon,
            perk: meta.perk,
            shortTitle: meta.shortTitle
          };
        });
        baseCards.push(getBonusCard());
        return baseCards;
      }

      function getFilteredDeck() {
        const all = getAllCards();
        if (activeCategory === 'All') return all;
        return all.filter((c) => !c.isBonus && c.category === activeCategory);
      }

      function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }

      function pickHand(deck, preferFreshFromPrev) {
        if (deck.length <= 3) {
          return deck.map((c) => c.cardId);
        }
        if (preferFreshFromPrev && handIds.length > 0) {
          const unseen = shuffleArray(deck.filter((c) => !handIds.includes(c.cardId)));
          const seen = shuffleArray(deck.filter((c) => handIds.includes(c.cardId)));
          return unseen.concat(seen).slice(0, 3).map((c) => c.cardId);
        }
        return deck.slice(0, 3).map((c) => c.cardId);
      }

      function toRoman(num) {
        const n = Number(num);
        if (!Number.isFinite(n) || n <= 0) return '★';
        const map = [
          [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
          [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
          [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
        ];
        let rem = Math.floor(n);
        let out = '';
        for (const [val, sym] of map) {
          while (rem >= val) {
            out += sym;
            rem -= val;
          }
        }
        return out || String(num);
      }

      function getCollectionDeck() {
        const all = getAllCards();
        if (collectionCategory === 'All') return all;
        return all.filter((c) => !c.isBonus && c.category === collectionCategory);
      }

      function updateCollectionBadge() {
        const badgeEl = document.getElementById('rogueCollectionBadge');
        if (!badgeEl) return;
        badgeEl.textContent = String(getAllCards().length).padStart(2, '0');
      }

      function syncCollectionFilterButtons() {
        document.querySelectorAll('[data-col-filter]').forEach((btn) => {
          const isActive = btn.getAttribute('data-col-filter') === collectionCategory;
          btn.classList.toggle('border-[var(--accent-solid)]', isActive);
          btn.classList.toggle('bg-[var(--accent-solid)]', isActive);
          btn.classList.toggle('text-[var(--accent-fg)]', isActive);
          btn.classList.toggle('border-[#46404D]', !isActive);
          btn.classList.toggle('bg-[#0A0A0D]', !isActive);
          btn.classList.toggle('text-[#8E8891]', !isActive);
        });
      }

      function renderCollectionGrid() {
        const gridEl = document.getElementById('collectionGrid');
        const countEl = document.getElementById('collectionCountLabel');
        const cards = getCollectionDeck();
        if (countEl) {
          countEl.textContent = `${String(cards.length).padStart(2, '0')} RELICS`;
        }
        if (!gridEl) return;
        if (!cards.length) {
          gridEl.innerHTML = `
            <div class="col-span-full border border-dashed border-[#46404D] bg-[#0A0A0D] p-8 text-center">
              <p class="font-display text-base font-semibold text-[#CFC9C2]">No relics in this category.</p>
              <p class="text-xs text-[#8E8891] mt-1">Switch filter back to All or add entries from <a href="admin.html#achievements" class="underline text-[var(--accent)] hover:text-[#CFC9C2]">CMS Editor</a>.</p>
            </div>
          `;
          return;
        }
        gridEl.innerHTML = cards.map((card) => {
          const safeId = escRogueHtml(card.cardId);
          const inHand = handIds.includes(card.cardId);
          const code = escRogueHtml(card.codeLabel);
          const rarityUpper = escRogueHtml(card.rarity.toUpperCase());
          const shortName = escRogueHtml(card.shortTitle || card.title || 'Relic');
          const badge = escRogueHtml(card.badge || 'Cleared');
          const suit = escRogueHtml(card.suit);
          const iconSvg = getPowerUpIconSvg(card.icon, 'size-14 sm:size-16');
          const rarityColor = card.rarity === 'legendary'
            ? 'text-[var(--accent)]'
            : (card.rarity === 'epic' || card.rarity === 'bonus' ? 'text-[var(--accent-alt)]' : 'text-[#CFC9C2]');
          return `
            <button type="button" class="arcana-tile ${inHand ? 'is-in-hand' : ''}" data-rarity="${escRogueHtml(card.rarity)}" data-collection-id="${safeId}" data-comic-pop="UNSEAL!" aria-label="Inspect card ${code}: ${shortName}">
              <div class="flex items-center justify-between gap-1 w-full border-b border-[#1F1C22] pb-1.5">
                <span class="font-arcade-score text-[9px] ${rarityColor}">${code}</span>
                <span class="font-mono text-[8px] font-bold uppercase tracking-widest ${rarityColor}">${rarityUpper}</span>
              </div>
              <div class="poker-art-stage flex-1 my-2 w-full" data-rarity="${escRogueHtml(card.rarity)}">
                ${iconSvg}
              </div>
              <div class="text-left w-full min-w-0">
                <p class="font-display text-[11px] font-bold text-[#CFC9C2] leading-snug line-clamp-2">${shortName}</p>
                <div class="mt-1.5 flex items-center justify-between gap-1 pt-1 border-t border-[#1F1C22]">
                  ${inHand
                    ? '<span class="font-arcade-score text-[7px] text-[var(--accent-alt)]">IN HAND</span>'
                    : `<span class="font-mono text-[9px] text-[#8E8891] truncate">${badge}</span>`}
                  <span class="font-arcade-score text-[8px] text-[#8E8891] shrink-0">${code}${suit}</span>
                </div>
              </div>
            </button>
          `;
        }).join('');

        gridEl.querySelectorAll('.arcana-tile').forEach((tile) => {
          tile.addEventListener('click', () => {
            window.openAchievementModal(tile.getAttribute('data-collection-id'), 'collection');
          });
        });
      }

      window.openCollectionModal = function () {
        const modal = document.getElementById('collectionModal');
        if (!modal) return;
        collectionCategory = 'All';
        syncCollectionFilterButtons();
        renderCollectionGrid();
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };

      window.closeCollectionModal = function () {
        const modal = document.getElementById('collectionModal');
        if (modal) {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
        const achModal = document.getElementById('achievementModal');
        if (!achModal || !achModal.classList.contains('is-open')) {
          document.body.style.overflow = '';
        }
      };

      window.setCollectionFilter = function (category) {
        collectionCategory = category || 'All';
        syncCollectionFilterButtons();
        renderCollectionGrid();
      };

      function renderHand(animateDeal) {
        const handEl = document.getElementById('rogueCardHand');
        const statusEl = document.getElementById('rogueDeckStatus');
        const rerollBtn = document.getElementById('rogueRerollBtn');
        const deck = getFilteredDeck();

        if (!deck.length) {
          if (handEl) {
            handEl.innerHTML = `
              <div class="col-span-full border border-dashed border-[#46404D] bg-[#0A0A0D] p-8 text-center">
                <p class="font-display text-lg font-semibold text-[#CFC9C2]">No cards found in this category.</p>
                <p class="text-sm text-[#8E8891] mt-1">Switch filter back to All or add entries from <a href="admin.html#achievements" class="underline text-[var(--accent)] hover:text-[#CFC9C2]">CMS Editor</a>.</p>
              </div>
            `;
          }
          if (statusEl) statusEl.textContent = 'SHOWING 00 / 00 CARDS';
          updateCollectionBadge();
          const colModalEmpty = document.getElementById('collectionModal');
          if (colModalEmpty && colModalEmpty.classList.contains('is-open')) renderCollectionGrid();
          return;
        }

        // Keep hand synced with filtered deck
        handIds = handIds.filter((id) => deck.some((c) => c.cardId === id));
        if (handIds.length === 0 || (deck.length > 3 && handIds.length < 3)) {
          handIds = pickHand(deck, false);
        } else if (deck.length <= 3) {
          handIds = deck.map((c) => c.cardId);
        }

        const shownCards = handIds.map((id) => deck.find((c) => c.cardId === id)).filter(Boolean);
        if (statusEl) {
          statusEl.textContent = `SHOWING ${String(shownCards.length).padStart(2, '0')} / ${String(deck.length).padStart(2, '0')} CARDS`;
        }
        if (rerollBtn) {
          const canReroll = deck.length > 3;
          rerollBtn.disabled = !canReroll;
          rerollBtn.classList.toggle('opacity-50', !canReroll);
          rerollBtn.classList.toggle('cursor-not-allowed', !canReroll);
          rerollBtn.innerHTML = canReroll ? 'Reroll 3 Cards <span class="hidden md:inline">[R]</span>' : 'All Category Cards Shown';
        }

        if (handEl) {
          handEl.innerHTML = shownCards.map((card, slotIdx) => {
            const safeId = escRogueHtml(card.cardId);
            const code = escRogueHtml(card.codeLabel);
            const rarityUpper = escRogueHtml(card.rarity.toUpperCase());
            const rarityColor = card.rarity === 'legendary'
              ? 'text-[var(--accent)]'
              : (card.rarity === 'epic' || card.rarity === 'bonus' ? 'text-[var(--accent-alt)]' : 'text-[#CFC9C2]');
            const title = escRogueHtml(card.title || 'Achievement Card');
            const badge = escRogueHtml(card.badge || 'Cleared');
            const perk = escRogueHtml(card.perk || '◈ Credential');
            const suit = escRogueHtml(card.suit);
            const iconSvg = getPowerUpIconSvg(card.icon, 'size-20');
            const dealClass = animateDeal ? 'is-dealing' : '';
            const delayStyle = animateDeal ? `style="--deal-delay: ${slotIdx * 75}ms;"` : '';
            return `
              <button type="button" class="poker-card ${dealClass}" ${delayStyle} data-rarity="${escRogueHtml(card.rarity)}" data-card-id="${safeId}" data-comic-pop="UNSEAL!">
                <div class="flex items-center justify-between gap-2 border-b border-[#1F1C22] pb-2">
                  <span class="font-arcade-score text-xs ${rarityColor}">${code}</span>
                  <span class="font-mono text-[10px] font-bold uppercase tracking-widest ${rarityColor}">${rarityUpper}</span>
                </div>
                <div class="poker-art-stage my-2.5 h-32 w-full" data-rarity="${escRogueHtml(card.rarity)}">
                  ${iconSvg}
                </div>
                <div class="flex-1 flex flex-col justify-between gap-2 min-w-0">
                  <div class="min-w-0">
                    <h2 class="font-display text-sm font-bold text-[#CFC9C2] leading-snug line-clamp-2">${title}</h2>
                    <p class="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#8E8891] truncate">${perk}</p>
                  </div>
                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-[#1F1C22]">
                    <span class="inline-flex border border-[var(--accent)] bg-[#040405] px-2 py-1 font-arcade-score text-[9px] text-[var(--accent)]">${badge}</span>
                    <span class="font-arcade-score text-[9px] text-[#8E8891]">${code}${suit}</span>
                  </div>
                </div>
              </button>
            `;
          }).join('');

          handEl.querySelectorAll('.poker-card').forEach((cardBtn) => {
            cardBtn.addEventListener('click', () => {
              window.openAchievementModal(cardBtn.getAttribute('data-card-id'));
            });
          });
        }

        updateCollectionBadge();
        const colModal = document.getElementById('collectionModal');
        if (colModal && colModal.classList.contains('is-open')) {
          renderCollectionGrid();
        }
      }

      function populateModal(card, idxInDeck, totalInDeck) {
        const codeEl = document.getElementById('modalCardCode');
        const rarityEl = document.getElementById('modalCardRarity');
        const catEl = document.getElementById('modalCardCategory');
        const artEl = document.getElementById('modalCardArt');
        const badgeEl = document.getElementById('modalCardBadge');
        const perkEl = document.getElementById('modalCardPerk');
        const titleEl = document.getElementById('modalCardTitle');
        const orgEl = document.getElementById('modalCardOrganizer');
        const periodEl = document.getElementById('modalCardPeriod');
        const descEl = document.getElementById('modalCardDescription');
        const counterEl = document.getElementById('modalCardCounter');
        const bonusCtaEl = document.getElementById('modalBonusCta');

        if (codeEl) codeEl.textContent = card.isBonus ? 'BONUS CARD' : `CARD ${card.codeLabel}`;
        if (rarityEl) rarityEl.textContent = card.rarity.toUpperCase();
        if (catEl) catEl.textContent = card.category || 'Achievement';
        if (artEl) {
          artEl.setAttribute('data-rarity', card.rarity || 'rare');
          artEl.innerHTML = getPowerUpIconSvg(card.icon, 'size-28 sm:size-32');
        }
        if (badgeEl) badgeEl.textContent = card.badge || 'Cleared';
        if (perkEl) perkEl.textContent = card.perk || '◈ Verified Buff';
        if (titleEl) titleEl.textContent = card.title || 'Untitled Achievement';
        if (orgEl) orgEl.textContent = card.organizer || '-';
        if (periodEl) periodEl.textContent = card.period || '-';
        if (descEl) descEl.textContent = card.description || '';
        if (counterEl) {
          counterEl.textContent = `${String(idxInDeck + 1).padStart(2, '0')} / ${String(totalInDeck).padStart(2, '0')}`;
        }
        if (bonusCtaEl) {
          const showCta = !!card.isBonus;
          bonusCtaEl.classList.toggle('hidden', !showCta);
          bonusCtaEl.classList.toggle('inline-flex', showCta);
          if (showCta && card.ctaLink) bonusCtaEl.setAttribute('href', card.ctaLink);
        }
      }

      window.openAchievementModal = function (cardId, source) {
        const modal = document.getElementById('achievementModal');
        modalSource = source === 'collection' ? 'collection' : 'hand';
        let deck = modalSource === 'collection' ? getCollectionDeck() : getFilteredDeck();
        if (!modal || !deck.length) return;
        let idx = deck.findIndex((c) => c.cardId === String(cardId));
        if (idx === -1) {
          deck = getAllCards();
          idx = deck.findIndex((c) => c.cardId === String(cardId));
        }
        if (idx === -1) idx = 0;
        const card = deck[idx];
        modalCardId = card.cardId;
        populateModal(card, idx, deck.length);
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };

      window.closeAchievementModal = function () {
        const modal = document.getElementById('achievementModal');
        if (modal) {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
        const colModal = document.getElementById('collectionModal');
        if (!colModal || !colModal.classList.contains('is-open')) {
          document.body.style.overflow = '';
        }
      };

      window.stepAchievementModal = function (step) {
        let deck = modalSource === 'collection' ? getCollectionDeck() : getFilteredDeck();
        if (!deck.length) deck = getAllCards();
        if (!deck.length) return;
        let idx = deck.findIndex((c) => c.cardId === modalCardId);
        if (idx === -1) {
          deck = getAllCards();
          idx = deck.findIndex((c) => c.cardId === modalCardId);
        }
        if (idx === -1) idx = 0;
        const nextIdx = (idx + step + deck.length) % deck.length;
        const card = deck[nextIdx];
        modalCardId = card.cardId;
        populateModal(card, nextIdx, deck.length);
      };

      window.rerollAchievementCards = function () {
        const deck = getFilteredDeck();
        if (deck.length <= 3) return;
        handIds = pickHand(deck, true);
        renderHand(true);
      };

      window.renderAchievementsStageSelect = function (items) {
        if (Array.isArray(items)) {
          window.CMS_ACHIEVEMENTS = items;
        }
        handIds = [];
        renderHand(false);
      };

      window.setFilter = function (category) {
        const buttons = document.querySelectorAll('.filter-btn');
        buttons.forEach((btn) => {
          btn.classList.remove('border-[var(--accent-solid)]', 'bg-[var(--accent-solid)]', 'text-[var(--accent-fg)]');
          btn.classList.add('border-[#46404D]', 'bg-[#0A0A0D]', 'text-[#8E8891]');
        });

        const activeBtn = document.getElementById('btn-' + category);
        if (activeBtn) {
          activeBtn.classList.remove('border-[#46404D]', 'bg-[#0A0A0D]', 'text-[#8E8891]');
          activeBtn.classList.add('border-[var(--accent-solid)]', 'bg-[var(--accent-solid)]', 'text-[var(--accent-fg)]');
        }

        activeCategory = category || 'All';
        handIds = [];
        renderHand(true);
      };

      if (!(window.CMS && window.CMS_DATA && window.CMS_DATA.achievements && Array.isArray(window.CMS_DATA.achievements.items))) {
        window.renderAchievementsStageSelect(defaultAchievements);
      }

      if (!window._achievementsKeyHandlerAttached) {
        window._achievementsKeyHandlerAttached = true;
        window.addEventListener('keydown', (e) => {
          const modal = document.getElementById('achievementModal');
          if (modal && modal.classList.contains('is-open')) {
            if (e.key === 'Escape') window.closeAchievementModal();
            if (e.key === 'ArrowLeft') window.stepAchievementModal(-1);
            if (e.key === 'ArrowRight') window.stepAchievementModal(1);
            return;
          }
          const colModal = document.getElementById('collectionModal');
          if (colModal && colModal.classList.contains('is-open')) {
            if (e.key === 'Escape') window.closeCollectionModal();
            return;
          }
          const hand = document.getElementById('rogueCardHand');
          if (!hand || !document.body.contains(hand)) return;
          const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
          if (e.key === 'r' || e.key === 'R') window.rerollAchievementCards();
          if (e.key === 'c' || e.key === 'C') window.openCollectionModal();
        });
      }
    }

    // 5. Gallery: Swipeable Album Stack + Looping 35mm Film Roll + Lightbox
    const lightboxEl = document.getElementById('lightboxModal');
    const albumStackEl = document.getElementById('albumStack');
    if (lightboxEl || albumStackEl || window.location.pathname.includes('gallery.html')) {
      document.querySelectorAll('#lightboxModal img').forEach(img => {
        img.style.setProperty('filter', 'none', 'important');
        img.style.setProperty('-webkit-filter', 'none', 'important');
      });

      const escHtml = (val) => String(val === undefined || val === null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

      const defaultPhotos = [
        { src: 'images/photo-portrait.jpg', alt: 'Portrait of Bima Arya Dewa', caption: 'Portrait' },
        { src: 'images/photo-campus.jpg', alt: 'Politeknik Negeri Semarang campus', caption: 'Campus, Semarang' },
        { src: 'images/photo-campus2.jpg', alt: 'Politeknik Negeri Semarang Gedung Kuliah Terpadu', caption: 'Gedung Kuliah Terpadu' },
        { src: 'images/valo.jpg', alt: 'Team project session', caption: 'Team project' },
        { src: 'images/rc.jpg', alt: 'Anything You Want showcase', caption: 'Anything You Want' },
        { src: 'images/photo-certificate.jpg', alt: 'Award certificate', caption: 'Award certificate' }
      ];

      const getPhotos = () => (Array.isArray(window.photos) ? window.photos : defaultPhotos);

      let activeStackIdx = 0;
      let currentIndex = 0;
      let manualRollPaused = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const modal = document.getElementById('lightboxModal');
      const imgEl = document.getElementById('lightboxImg');
      const capEl = document.getElementById('lightboxCaption');

      window.openLightbox = function (index) {
        const photos = getPhotos();
        if (!photos.length) return;
        currentIndex = ((index % photos.length) + photos.length) % photos.length;
        if (imgEl && capEl && photos[currentIndex]) {
          imgEl.src = photos[currentIndex].src;
          imgEl.alt = photos[currentIndex].alt || photos[currentIndex].caption || '';
          capEl.textContent = `${photos[currentIndex].caption || photos[currentIndex].alt || ''} · ${currentIndex + 1} / ${photos.length}`;
        }
        if (modal) {
          modal.classList.remove('hidden');
          modal.classList.add('is-open');
          modal.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
        }
      };

      window.closeLightbox = function () {
        if (modal) {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
        document.body.style.overflow = '';
      };

      window.changePhoto = function (step) {
        const photos = getPhotos();
        if (!photos.length) return;
        currentIndex = (currentIndex + step + photos.length) % photos.length;
        if (imgEl && capEl && photos[currentIndex]) {
          imgEl.src = photos[currentIndex].src;
          imgEl.alt = photos[currentIndex].alt || photos[currentIndex].caption || '';
          capEl.textContent = `${photos[currentIndex].caption || photos[currentIndex].alt || ''} · ${currentIndex + 1} / ${photos.length}`;
        }
      };

      function syncActiveMeta(photos) {
        const counterEl = document.getElementById('albumCounter');
        const titleEl = document.getElementById('albumCaption');
        const altEl = document.getElementById('albumAlt');
        if (!photos.length) {
          if (counterEl) counterEl.textContent = '00A / 00';
          if (titleEl) titleEl.textContent = 'No photos yet';
          if (altEl) altEl.textContent = 'Add photos via CMS Editor (Gallery tab).';
          return;
        }
        const photo = photos[activeStackIdx];
        const frameNo = String(activeStackIdx + 1).padStart(2, '0') + 'A';
        const totalStr = String(photos.length).padStart(2, '0');
        if (counterEl) counterEl.textContent = `${frameNo} / ${totalStr}`;
        if (titleEl) titleEl.textContent = photo.caption || photo.alt || `Frame ${frameNo}`;
        if (altEl) altEl.textContent = photo.alt || 'Click the top sleeve or button below to open full resolution.';

        document.querySelectorAll('#filmRollTrack .film-frame').forEach(btn => {
          const idx = parseInt(btn.getAttribute('data-frame-index'), 10);
          btn.classList.toggle('is-active', idx === activeStackIdx);
        });
      }

      function updateStackPositions(photos) {
        const stack = document.getElementById('albumStack');
        if (!stack || !photos.length) return;
        const n = photos.length;
        const cards = stack.querySelectorAll('.album-card');
        cards.forEach((card) => {
          const idx = parseInt(card.getAttribute('data-photo-index'), 10);
          const rel = (idx - activeStackIdx + n) % n;
          card.classList.remove('is-top', 'is-behind-1', 'is-behind-2', 'is-hidden-back', 'is-dragging');
          card.style.transition = '';
          card.style.transform = '';
          card.style.opacity = '';
          if (rel === 0) card.classList.add('is-top');
          else if (rel === 1) card.classList.add('is-behind-1');
          else if (rel === 2) card.classList.add('is-behind-2');
          else card.classList.add('is-hidden-back');
        });
        syncActiveMeta(photos);
      }

      function stepAlbumStack(step, triggerPop) {
        const photos = getPhotos();
        if (!photos.length) return;
        activeStackIdx = (activeStackIdx + step + photos.length) % photos.length;
        updateStackPositions(photos);
        if (triggerPop && typeof window.triggerComicPop === 'function') {
          const stack = document.getElementById('albumStack');
          if (stack) {
            const rect = stack.getBoundingClientRect();
            window.triggerComicPop(rect.left + rect.width / 2, rect.top + 36, 'FLICK!', true);
          }
        }
      }

      function jumpAlbumTo(idx) {
        const photos = getPhotos();
        if (!photos.length) return;
        activeStackIdx = ((idx % photos.length) + photos.length) % photos.length;
        updateStackPositions(photos);
      }

      function bindStackDrag(photos) {
        const stack = document.getElementById('albumStack');
        if (!stack || !photos.length) return;

        let dragStartX = 0;
        let dragStartY = 0;
        let dragDx = 0;
        let dragDy = 0;
        let rafPending = false;
        let activeCard = null;
        let isDragging = false;

        stack.onpointerdown = (e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          const topCard = stack.querySelector('.album-card.is-top');
          if (!topCard || !topCard.contains(e.target)) return;
          activeCard = topCard;
          dragStartX = e.clientX;
          dragStartY = e.clientY;
          dragDx = 0;
          dragDy = 0;
          isDragging = true;
          activeCard.style.transition = '';
          activeCard.classList.add('is-dragging');
          try { stack.setPointerCapture(e.pointerId); } catch (err) {}
        };

        stack.onpointermove = (e) => {
          if (!isDragging || !activeCard) return;
          dragDx = e.clientX - dragStartX;
          dragDy = e.clientY - dragStartY;
          if (rafPending) return;
          rafPending = true;
          requestAnimationFrame(() => {
            rafPending = false;
            if (!isDragging || !activeCard) return;
            const rot = dragDx * 0.04;
            activeCard.style.transform = `translate3d(${dragDx}px, ${dragDy * 0.22}px, 0) rotate(${rot}deg)`;
          });
        };

        const endDrag = (e, cancelled) => {
          if (!isDragging || !activeCard) return;
          isDragging = false;
          rafPending = false;
          activeCard.classList.remove('is-dragging');
          const moved = dragDx;
          const cardRef = activeCard;
          activeCard = null;

          if (!cancelled && Math.abs(moved) > 65) {
            const dir = moved < 0 ? 1 : -1;
            cardRef.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease';
            cardRef.style.transform = `translate3d(${moved < 0 ? -250 : 250}px, 16px, 0) rotate(${moved < 0 ? -11 : 11}deg)`;
            cardRef.style.opacity = '0';
            setTimeout(() => {
              stepAlbumStack(dir, true);
            }, 220);
          } else {
            const settleRef = cardRef;
            cardRef.style.transition = 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)';
            requestAnimationFrame(() => {
              cardRef.style.transform = '';
            });
            setTimeout(() => {
              if (activeCard !== settleRef && !isDragging) {
                settleRef.style.transition = '';
              }
            }, 370);
            if (!cancelled && Math.abs(moved) < 8) {
              window.openLightbox(activeStackIdx);
            }
          }
        };

        stack.onpointerup = (e) => endDrag(e, false);
        stack.onpointercancel = (e) => endDrag(e, true);
      }

      function setRollPaused(paused) {
        const track = document.getElementById('filmRollTrack');
        const statusEl = document.getElementById('filmRollStatus');
        const toggleBtn = document.getElementById('filmRollToggleBtn');
        if (track) track.classList.toggle('is-paused', paused);
        if (statusEl) {
          statusEl.textContent = paused ? 'ROLL: PAUSED' : 'ROLL: RUNNING';
          statusEl.style.color = paused ? 'var(--accent)' : '#8E8891';
        }
        if (toggleBtn) {
          toggleBtn.textContent = manualRollPaused ? 'Resume Roll' : 'Pause Roll';
          toggleBtn.setAttribute('aria-pressed', String(manualRollPaused));
        }
      }

      window.renderGalleryExperience = function (photoList) {
        const photos = Array.isArray(photoList) ? photoList : getPhotos();
        const stack = document.getElementById('albumStack');
        const rollTrack = document.getElementById('filmRollTrack');
        if (!stack && !rollTrack) return;

        if (activeStackIdx >= photos.length) activeStackIdx = 0;

        if (stack) {
          if (!photos.length) {
            stack.innerHTML = `
              <div class="rounded-[2px] border border-dashed border-[#46404D] bg-[#0A0A0D] h-full flex flex-col items-center justify-center p-6 text-center">
                <p class="font-display text-lg font-bold text-[#CFC9C2]">No photos in gallery yet.</p>
                <a href="admin.html#gallery" class="mt-3 rounded-[2px] border border-[var(--accent)] px-4 py-2 font-mono text-xs text-[var(--accent)]">Open CMS Editor</a>
              </div>
            `;
          } else {
            stack.innerHTML = photos.map((photo, idx) => {
              const frameNo = String(idx + 1).padStart(2, '0') + 'A';
              const src = escHtml(photo.src);
              const alt = escHtml(photo.alt || photo.caption || '');
              const caption = escHtml(photo.caption || photo.alt || `Frame ${frameNo}`);
              return `
                <div class="album-card" data-photo-index="${idx}">
                  <div class="polaroid-photo-well">
                    <img src="${src}" alt="${alt}" draggable="false" class="noir-photo h-full w-full object-cover pointer-events-none" loading="eager" />
                  </div>
                  <div class="polaroid-chin">
                    <div class="min-w-0">
                      <p class="font-emo-italic text-xl font-bold text-[#141018] leading-tight truncate">${caption}</p>
                      <p class="font-mono text-[10px] uppercase tracking-wider text-[#47404F] mt-0.5">SWIPE OR TAP TO EXPAND</p>
                    </div>
                    <span class="shrink-0 border border-[#5C0A12]/45 bg-[#5C0A12]/10 px-2 py-1 font-arcade-score text-[9px] text-[#5C0A12]">
                      ${frameNo}
                    </span>
                  </div>
                </div>
              `;
            }).join('');
            updateStackPositions(photos);
            bindStackDrag(photos);
          }
        }

        if (rollTrack) {
          if (!photos.length) {
            rollTrack.innerHTML = '';
          } else {
            const doubled = photos.concat(photos);
            rollTrack.innerHTML = doubled.map((photo, idx) => {
              const origIdx = idx % photos.length;
              const frameNo = String(origIdx + 1).padStart(2, '0') + 'A';
              const src = escHtml(photo.src);
              const alt = escHtml(photo.alt || photo.caption || '');
              const caption = escHtml(photo.caption || photo.alt || `Frame ${frameNo}`);
              return `
                <button type="button" class="film-frame ${origIdx === activeStackIdx ? 'is-active' : ''}" data-frame-index="${origIdx}" data-comic-pop="FRAME!" aria-label="Select frame ${frameNo}: ${caption}">
                  <div class="relative h-24 w-full overflow-hidden border-b border-[#1F1C22]">
                    <img src="${src}" alt="${alt}" draggable="false" class="noir-photo h-full w-full object-cover pointer-events-none" loading="lazy" />
                    <span class="absolute top-1.5 left-1.5 rounded-[2px] bg-[#040405]/85 px-1.5 py-0.5 font-mono text-[10px] text-[#CFC9C2]">${frameNo}</span>
                  </div>
                  <p class="truncate px-2.5 py-1.5 font-mono text-[11px] text-[#CFC9C2]">${caption}</p>
                </button>
              `;
            }).join('');

            rollTrack.querySelectorAll('.film-frame').forEach(btn => {
              btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-frame-index'), 10);
                jumpAlbumTo(idx);
              });
            });
          }
        }

        syncActiveMeta(photos);
        setRollPaused(manualRollPaused);
      };

      const prevBtn = document.getElementById('albumPrevBtn');
      const nextBtn = document.getElementById('albumNextBtn');
      const inspectBtn = document.getElementById('albumInspectBtn');
      const rollViewport = document.getElementById('filmRollViewport');
      const rollToggleBtn = document.getElementById('filmRollToggleBtn');

      if (prevBtn) prevBtn.onclick = () => stepAlbumStack(-1, false);
      if (nextBtn) nextBtn.onclick = () => stepAlbumStack(1, false);
      if (inspectBtn) inspectBtn.onclick = () => window.openLightbox(activeStackIdx);

      if (rollToggleBtn) {
        rollToggleBtn.onclick = () => {
          manualRollPaused = !manualRollPaused;
          setRollPaused(manualRollPaused);
        };
      }

      if (rollViewport) {
        const holdPause = () => setRollPaused(true);
        const holdRelease = () => {
          if (!manualRollPaused) setRollPaused(false);
        };
        rollViewport.addEventListener('pointerdown', holdPause);
        rollViewport.addEventListener('pointerup', holdRelease);
        rollViewport.addEventListener('pointercancel', holdRelease);
        rollViewport.addEventListener('mouseenter', holdPause);
        rollViewport.addEventListener('mouseleave', holdRelease);
        rollViewport.addEventListener('focusin', holdPause);
        rollViewport.addEventListener('focusout', holdRelease);
      }

      if (!(window.CMS && window.CMS_DATA && Array.isArray(window.CMS_DATA.gallery))) {
        window.renderGalleryExperience(getPhotos());
      }

      if (!window._galleryKeyHandlerAttached) {
        window._galleryKeyHandlerAttached = true;
        window.addEventListener('keydown', (e) => {
          const m = document.getElementById('lightboxModal');
          if (m && m.classList.contains('is-open')) {
            if (e.key === 'Escape') window.closeLightbox();
            if (e.key === 'ArrowLeft') window.changePhoto(-1);
            if (e.key === 'ArrowRight') window.changePhoto(1);
            return;
          }
          const stack = document.getElementById('albumStack');
          if (stack && document.body.contains(stack)) {
            if (e.key === 'ArrowLeft') stepAlbumStack(-1, false);
            if (e.key === 'ArrowRight') stepAlbumStack(1, false);
          }
        });
      }
    }

    // 6. Contact page copy buttons and form
    window.copyToClipboard = async function (label, text) {
      let copyVal = text;
      try {
        let contact = window.CMS_DATA && window.CMS_DATA.contact;
        const draft = localStorage.getItem('cms_draft_content');
        if (draft) {
          const parsed = JSON.parse(draft);
          if (parsed && parsed.contact) contact = parsed.contact;
        }
        if (contact) {
          if (label === 'Phone' && contact.phone) copyVal = contact.phone;
          else if (label === 'Email' && contact.email) copyVal = contact.email;
          else if (label === 'Location' && (contact.locationCopy || contact.location)) {
            copyVal = contact.locationCopy || contact.location;
          }
        }
      } catch (err) {}

      try {
        await navigator.clipboard.writeText(copyVal);
        const btn = document.getElementById('btn-copy-' + label);
        if (!btn) return;
        const copyIcon = btn.querySelector('.copy-icon');
        const checkIcon = btn.querySelector('.check-icon');

        if (copyIcon && checkIcon) {
          copyIcon.classList.add('hidden');
          checkIcon.classList.remove('hidden');

          setTimeout(() => {
            copyIcon.classList.remove('hidden');
            checkIcon.classList.add('hidden');
          }, 1800);
        }
      } catch (e) {
        console.error('Could not copy text', e);
      }
    };

    window.validateAndSubmit = async function (e) {
      e.preventDefault();
      const form = document.getElementById('contactForm');
      const submitBtn = document.getElementById('submitBtn');
      const btnText = document.getElementById('btnText');
      const btnLoading = document.getElementById('btnLoading');
      const formErrorAlert = document.getElementById('formErrorAlert');
      const formErrorMessage = document.getElementById('formErrorMessage');

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const messageInput = document.getElementById('message');
      if (!form || !nameInput || !emailInput || !messageInput) return;

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      let hasError = false;
      if (formErrorAlert) formErrorAlert.classList.add('hidden');

      if (name.length < 2) {
        document.getElementById('error-name')?.classList.remove('hidden');
        nameInput.classList.add('border-rose-500');
        hasError = true;
      } else {
        document.getElementById('error-name')?.classList.add('hidden');
        nameInput.classList.remove('border-rose-500');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        document.getElementById('error-email')?.classList.remove('hidden');
        emailInput.classList.add('border-rose-500');
        hasError = true;
      } else {
        document.getElementById('error-email')?.classList.add('hidden');
        emailInput.classList.remove('border-rose-500');
      }

      if (message.length < 10) {
        document.getElementById('error-message')?.classList.remove('hidden');
        messageInput.classList.add('border-rose-500');
        hasError = true;
      } else {
        document.getElementById('error-message')?.classList.add('hidden');
        messageInput.classList.remove('border-rose-500');
      }

      if (hasError) return;

      submitBtn.disabled = true;
      btnText.classList.add('hidden');
      btnLoading.classList.remove('hidden');

      let targetEmail = 'email.bimaaryadewa@gmail.com';
      try {
        const draft = localStorage.getItem('cms_draft_content');
        if (draft) {
          const parsed = JSON.parse(draft);
          if (parsed.contact && (parsed.contact.formSubmitEmail || parsed.contact.email)) {
            targetEmail = parsed.contact.formSubmitEmail || parsed.contact.email;
          }
        } else if (window.CMS_DATA && window.CMS_DATA.contact) {
          targetEmail = window.CMS_DATA.contact.formSubmitEmail || window.CMS_DATA.contact.email || targetEmail;
        }
      } catch (err) {
        console.warn('Could not read dynamic email:', err);
      }

      try {
        const formData = new FormData(form);
        const response = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
          method: 'POST',
          headers: {
            'Accept': 'application/json'
          },
          body: formData
        });

        const result = await response.json();

        if (response.ok && (result.success === true || result.success === 'true')) {
          form.classList.add('hidden');
          const successCard = document.getElementById('successCard');
          if (successCard) successCard.classList.remove('hidden');
          const successEmail = document.getElementById('cms-contact-success-email');
          if (successEmail) successEmail.textContent = targetEmail;

          const mainEl = document.querySelector('main');
          if (mainEl) {
            window.scrollTo({ top: mainEl.offsetTop - 50, behavior: 'smooth' });
          }
        } else {
          throw new Error(result.message || 'Gagal mengirim pesan.');
        }
      } catch (err) {
        console.error('Submission error:', err);
        const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent('Pesan dari Portofolio - ' + name)}&body=${encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`)}`;
        if (formErrorMessage) {
          formErrorMessage.innerHTML = `
            Terjadi kendala pengiriman: ${err.message || 'Gagal terhubung ke server'}.<br>
            <a href="${mailtoUrl}" class="mt-1 inline-block font-semibold underline text-[#F2F2F0]">Klik di sini untuk mengirim langsung via Email App / Gmail &rarr;</a>
          `;
        }
        if (formErrorAlert) formErrorAlert.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        btnText.classList.remove('hidden');
        btnLoading.classList.add('hidden');
      }
    };

    ['name', 'email', 'message'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el._hasInputHandler) {
        el._hasInputHandler = true;
        el.addEventListener('input', function () {
          this.classList.remove('border-rose-500');
          const err = document.getElementById('error-' + id);
          if (err) err.classList.add('hidden');
        });
      }
    });

    window.copyText = function (text, btnId) {
      navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        const origHTML = btn.innerHTML;
        btn.innerHTML = `<svg class="size-4" style="color:#F2F2F0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg><span class="text-xs font-semibold" style="color:#F2F2F0">Copied!</span>`;
        setTimeout(() => { btn.innerHTML = origHTML; }, 2000);
      }).catch(err => {
        console.warn('Clipboard write failed:', err);
      });
    };

    window.handleSubmit = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      const form = document.getElementById('contactForm');
      const success = document.getElementById('successCard');
      if (form && success) {
        form.classList.add('hidden');
        success.classList.remove('hidden');
      }
      return false;
    };

    window.resetFormState = function () {
      const form = document.getElementById('contactForm');
      const success = document.getElementById('successCard');
      const formErrorAlert = document.getElementById('formErrorAlert');
      if (form && success) {
        form.reset();
        form.classList.remove('hidden');
        if (formErrorAlert) formErrorAlert.classList.add('hidden');
        success.classList.add('hidden');
      }
    };

    if (window.CMS && typeof window.CMS.apply === 'function') {
      window.CMS.apply();
    }
  }

  // ==========================================
  // 9. BOOTSTRAP, HALFTONE & COMIC CLICK FX
  // ==========================================
  window.triggerComicPop = function (x, y, label, isAlt) {
    if (window.CMS_COMIC_FX === false) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const pop = document.createElement('span');
    pop.className = 'comic-pop-burst' + (isAlt ? ' is-alt' : '');
    pop.textContent = label || 'REVERB!';
    const safeX = Math.max(48, Math.min(window.innerWidth - 48, x));
    const safeY = Math.max(48, Math.min(window.innerHeight - 36, y));
    pop.style.left = safeX + 'px';
    pop.style.top = safeY + 'px';
    document.body.appendChild(pop);
    pop.addEventListener('animationend', () => pop.remove(), { once: true });
    setTimeout(() => {
      if (pop.isConnected) pop.remove();
    }, 700);
  };

  function setupComicClickFX() {
    if (window._comicClickFxAttached) return;
    window._comicClickFxAttached = true;

    document.addEventListener('click', (e) => {
      if (window.CMS_COMIC_FX === false) return;
      const target = e.target.closest('a.btn-arcade, a.btn-arcade-secondary, button.btn-arcade, button.btn-arcade-secondary, [data-comic-pop], #mbMiniPlayBtn, #mbPlayBtn, #mbNextBtn, #mbMiniNextBtn, #mbPrevBtn, .filter-btn');
      if (!target) return;
      if (target.id === 'cmsClearDraftBtn' || target.closest('#albumStack')) return;

      let label = target.getAttribute('data-comic-pop');
      let isAlt = false;
      if (!label) {
        const id = target.id || '';
        if (id.startsWith('btn-copy-')) { label = 'COPIED!'; isAlt = true; }
        else if (id === 'mbMiniPlayBtn' || id === 'mbPlayBtn') {
          const nowPlaying = currentSourceType === 'mp3' ? (audio && !audio.paused) : state.isPlaying;
          label = nowPlaying ? 'REVERB!' : 'HUSH!';
        }
        else if (id === 'mbNextBtn' || id === 'mbMiniNextBtn') { label = 'SKIP!'; isAlt = true; }
        else if (id === 'mbPrevBtn') { label = 'BACK!'; isAlt = true; }
        else if (id === 'submitBtn') { label = 'SEALED!'; }
        else if (target.classList.contains('filter-btn')) { label = 'SHIFT!'; isAlt = true; }
        else if (target.classList.contains('btn-arcade-secondary')) { label = 'ECHO!'; isAlt = true; }
        else { label = 'REVERB!'; }
      }

      let x = e.clientX;
      let y = e.clientY;
      if (!x && !y) {
        const rect = target.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + 8;
      }
      window.triggerComicPop(x, y, label, isAlt);
    });
  }

  function injectStageWipe() {
    if (document.getElementById('stageWipeOverlay')) return;
    const wipe = document.createElement('div');
    wipe.id = 'stageWipeOverlay';
    wipe.setAttribute('aria-hidden', 'true');
    wipe.innerHTML = '<div class="text-center px-6"><p class="font-arcade-score text-[10px] sm:text-xs uppercase text-[var(--accent)] mb-3">❖ CUEING NOCTURNE ❖</p><p id="stageWipeLabel" class="font-display text-3xl sm:text-5xl font-extrabold text-[#CFC9C2] duotone-title">NOCTURNE 01 // BIO</p><div class="stage-wipe-bar" aria-hidden="true"><div class="stage-wipe-bar-fill"></div></div></div>';
    document.body.appendChild(wipe);
  }

  function injectWatermark() {
    if (!document.getElementById('halftoneCornerTR')) {
      const tr = document.createElement('div');
      tr.id = 'halftoneCornerTR';
      tr.className = 'halftone-corner-tr';
      tr.setAttribute('aria-hidden', 'true');
      document.body.prepend(tr);
    }
    if (!document.getElementById('halftoneCornerBL')) {
      const bl = document.createElement('div');
      bl.id = 'halftoneCornerBL';
      bl.className = 'halftone-corner-bl';
      bl.setAttribute('aria-hidden', 'true');
      document.body.prepend(bl);
    }
    if (document.getElementById('ruanmeiWatermark')) return;
    const wm = document.createElement('div');
    wm.id = 'ruanmeiWatermark';
    wm.className = 'ruanmei-watermark';
    wm.setAttribute('aria-hidden', 'true');
    wm.innerHTML = '<span class="ruanmei-chars">阮梅</span><span class="ruanmei-seal">梅</span>';
    document.body.prepend(wm);
  }

  function bootstrap() {
    injectWatermark();
    injectStageWipe();
    injectStyles();
    injectWidgetHTML();
    initAudio();
    updateUI();
    updateActiveNavLinks(window.location.href);
    setupSeamlessNavigation();
    setupComicClickFX();
    initCurrentPageFeatures();

    if (state.isPlaying) {
      const track = PLAYLIST[state.currentIndex] || { file: '' };
      if (extractYouTubeId(track.file)) {
        playTrack(state.currentIndex, state.currentTime || 0);
      } else {
        const promise = audio.play();
        if (promise !== undefined) {
          promise.then(() => {
            hideResumeToast();
            updateUI();
          }).catch(() => {
            showResumeToast();
          });
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

  // Save state on tab close or navigation
  window.addEventListener('beforeunload', saveState);

})();
