// Keep the original document (and its audio element) alive. The iframe loads
// whole Hugo pages so Hextra and article scripts keep their normal lifecycle.
export function keepMusicDuringNavigation(connectPlayer, hasPlayback) {
  let frame;
  let activePage = window;
  let entry = 0;
  let nextEntry = 0;
  let destination;
  const scrollPositions = new Map();

  function rememberScroll() {
    scrollPositions.set(entry, [activePage.scrollX, activePage.scrollY]);
  }

  function focusDestination(page, url, position) {
    let section;
    if (url.hash) {
      try {
        section = page.document.getElementById(decodeURIComponent(url.hash.slice(1)));
      } catch {
        // A malformed fragment has no corresponding element.
      }
    }

    const focusTarget = section || page.document.getElementById("content");
    if (focusTarget && !focusTarget.hasAttribute("tabindex")) {
      focusTarget.tabIndex = -1;
    }
    focusTarget?.focus({ preventScroll: true });
    if (position) page.scrollTo(...position);
    else if (section) section.scrollIntoView();
    else page.scrollTo(0, 0);
  }

  function loadPage(url, position) {
    destination = { url, position };
    const current = new URL(activePage.location.href);
    if (activePage !== window && current.pathname === url.pathname && current.search === url.search) {
      activePage.history.replaceState(null, "", url.href);
      focusDestination(activePage, url, position);
      return;
    }

    if (!frame) {
      frame = document.createElement("iframe");
      frame.className = "music-navigation-frame";
      frame.title = "博客页面";
      frame.hidden = true;
      frame.src = url.href;
      frame.addEventListener("load", showLoadedPage);
      document.body.append(frame);
    } else {
      frame.contentWindow.location.replace(url.href);
    }
  }

  function showLoadedPage() {
    try {
      const page = frame.contentWindow;
      const loaded = new URL(page.location.href);
      if (loaded.href === "about:blank") return;
      if (loaded.origin !== location.origin || !page.document.getElementById("content")) {
        location.replace(destination.url.href);
        return;
      }

      activePage = page;
      document.title = page.document.title;
      frame.title = document.title;
      frame.hidden = false;
      document.body.classList.add("music-navigation-active");
      for (const child of document.body.children) {
        if (child !== frame) child.inert = true;
      }
      if (loaded.href !== location.href) {
        history.replaceState(history.state, "", loaded.href);
      }
      page.focus();
      focusDestination(page, loaded, destination.position);
    } catch {
      location.replace(destination.url.href);
    }
  }

  function visit(url) {
    rememberScroll();
    if (!history.state?.musicNavigation) {
      history.replaceState({ ...history.state, musicNavigation: entry }, "", location.href);
    }
    entry = ++nextEntry;
    history.pushState({ musicNavigation: entry }, "", url.href);
    loadPage(url);
  }

  function handleLink(event) {
    if (
      event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey || !hasPlayback()
    ) return;

    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

    const url = new URL(link.href, activePage.location.href);
    if (!["http:", "https:"].includes(url.protocol)) return;
    if (url.origin !== location.origin || /\.[^/]+$/.test(url.pathname)) {
      if (activePage !== window) {
        event.preventDefault();
        location.assign(url.href);
      }
      return;
    }

    const current = new URL(location.href);
    if (!frame && current.pathname === url.pathname && current.search === url.search) return;
    event.preventDefault();
    if (current.href !== url.href) visit(url);
  }

  window.addEventListener("popstate", (event) => {
    if (!frame) return;
    rememberScroll();
    entry = event.state?.musicNavigation || 0;
    loadPage(new URL(location.href), scrollPositions.get(entry));
  });

  document.addEventListener("click", handleLink);

  window.connectBlogMusicPage = (page, player) => {
    if (!frame || page !== frame.contentWindow) return false;
    connectPlayer(player);
    page.document.addEventListener("click", handleLink);
    return true;
  };
}
