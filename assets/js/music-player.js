import { keepMusicDuringNavigation } from "./music-navigation.js";
import { createMusicPulse } from "./music-pulse.js";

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
  let pulse = 0;
  const preparePulse = createMusicPulse(audio, (level) => {
    pulse = level;
    view.container.style.setProperty("--music-pulse", pulse);
  });

  function syncView() {
    const track = tracks[currentIndex];
    const playing = !audio.paused && !audio.ended;
    const label = playing ? "暂停" : "播放";
    view.ball.setAttribute("aria-label", playing ? `音乐播放器：${track.title}播放中` : "音乐播放器");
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
    preparePulse();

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
      container,
      ball: container.querySelector("[data-music-ball]"),
      title: container.querySelector("[data-title]"),
      artist: container.querySelector("[data-artist]"),
      cover: container.querySelector("[data-cover]"),
      placeholder: container.querySelector("[data-cover-placeholder]"),
      toggle: container.querySelector("[data-toggle]"),
      playIcon: container.querySelector("[data-play-icon]"),
      pauseIcon: container.querySelector("[data-pause-icon]"),
      status: container.querySelector("[data-playback-status]"),
    };

    const panel = container.querySelector("#music-panel");
    const page = container.ownerDocument;

    function setPanelOpen(open) {
      if (!open && panel.contains(page.activeElement)) controls.ball.focus({ preventScroll: true });
      panel.inert = !open;
      container.toggleAttribute("data-open", open);
      controls.ball.setAttribute("aria-expanded", String(open));
    }

    container.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") setPanelOpen(true);
    });

    container.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") setPanelOpen(false);
    });

    controls.ball.addEventListener("click", (event) => {
      setPanelOpen(event.pointerType === "mouse" || panel.inert);
    });

    page.addEventListener("click", (event) => {
      if (!panel.inert && !container.contains(event.target)) setPanelOpen(false);
    });

    container.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || panel.inert) return;
      event.stopPropagation();
      setPanelOpen(false);
    });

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
    view.container.style.setProperty("--music-pulse", pulse);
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
