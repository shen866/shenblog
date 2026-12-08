import { keepMusicDuringNavigation } from "./music-navigation.js";

const player = document.querySelector("[data-music-player]");

if (!connectedToParent(player)) {
  startPlayer(player);
}

function connectedToParent(view) {
  if (window.parent === window) return false;
  try {
    return window.parent.connectBlogMusicPage?.(window, view) ?? false;
  } catch {
    // The blog can also run inside an unrelated preview iframe.
    return false;
  }
}

function startPlayer(root) {
  const tracks = JSON.parse(root.dataset.musicPlayer);
  const audio = root.querySelector("audio");
  let view;
  let currentIndex = 0;
  let playRequest = 0;
  let playbackError = "";

  function syncView() {
    const track = tracks[currentIndex];
    const playing = !audio.paused && !audio.ended;
    const label = playing ? "暂停" : "播放";
    view.title.textContent = track.title;
    view.artist.textContent = track.artist;
    if (track.cover && view.cover.getAttribute("src") !== track.cover) {
      view.cover.src = track.cover;
      view.cover.hidden = false;
      view.placeholder.hidden = true;
    } else if (!track.cover) {
      view.cover.removeAttribute("src");
      view.cover.hidden = true;
      view.placeholder.hidden = false;
    }
    view.toggle.setAttribute("aria-label", label);
    view.toggle.title = label;
    view.playIcon.hidden = playing;
    view.pauseIcon.hidden = !playing;
    view.status.textContent = playbackError;
  }

  function showError() {
    playbackError = "无法播放，请重试。";
    syncView();
  }

  async function playTrack(index) {
    const request = ++playRequest;
    playbackError = "";

    if (index !== currentIndex || !audio.hasAttribute("src") || audio.error) {
      currentIndex = index;
      audio.src = tracks[index].src;
    }
    syncView();

    try {
      await audio.play();
    } catch (error) {
      if (request === playRequest && error.name !== "AbortError") showError();
    }
  }

  function connectPlayer(container) {
    const controls = {
      title: container.querySelector("[data-title]"),
      artist: container.querySelector("[data-artist]"),
      cover: container.querySelector("[data-cover]"),
      placeholder: container.querySelector("[data-cover-placeholder]"),
      toggle: container.querySelector("[data-toggle]"),
      playIcon: container.querySelector("[data-play-icon]"),
      pauseIcon: container.querySelector("[data-pause-icon]"),
      status: container.querySelector("[data-playback-status]"),
    };

    controls.toggle.addEventListener("click", () => {
      if (audio.paused || audio.ended) {
        playTrack(currentIndex);
      } else {
        ++playRequest;
        audio.pause();
      }
    });

    const previous = container.querySelector("[data-previous]");
    const next = container.querySelector("[data-next]");
    previous.disabled = next.disabled = tracks.length === 1;

    previous.addEventListener("click", () => {
      playTrack((currentIndex + tracks.length - 1) % tracks.length);
    });

    next.addEventListener("click", () => {
      playTrack((currentIndex + 1) % tracks.length);
    });

    function showCoverPlaceholder() {
      controls.cover.hidden = true;
      controls.placeholder.hidden = false;
    }

    controls.cover.addEventListener("error", showCoverPlaceholder);
    if (controls.cover.complete && !controls.cover.naturalWidth) showCoverPlaceholder();

    view = controls;
    syncView();
  }

  connectPlayer(root);
  keepMusicDuringNavigation(connectPlayer, () => audio.hasAttribute("src"));

  audio.addEventListener("play", syncView);
  audio.addEventListener("pause", syncView);
  audio.addEventListener("error", showError);
  audio.addEventListener("ended", () => {
    syncView();
    if (currentIndex + 1 < tracks.length) playTrack(currentIndex + 1);
  });
}
