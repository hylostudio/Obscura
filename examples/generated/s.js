(function installProtection(options = {}) {
  const { canonical, allowedHosts = [], allowSubdomains = false, redirectCopies = false, preventSave = true, message = "This page can't be saved", background = '#1f2a4d', color = '#fff', duration = 2500, font = "700 15px/1.35 'Google Sans Flex',system-ui,sans-serif" } = options;
  if (typeof window === 'undefined' || location.protocol === 'about:') return () => {};
  const target = canonical ? new URL(canonical) : null;
  if (target && !['https:', 'http:'].includes(target.protocol)) throw new Error('Invalid canonical URL');
  const hosts = [...allowedHosts, ...(target ? [target.hostname] : []), 'localhost', '127.0.0.1', '[::1]'].map(h => h.toLowerCase());
  const allowed = hosts.some(h => location.hostname === h || (allowSubdomains && location.hostname.endsWith('.' + h)));
  if (redirectCopies && target && (location.protocol === 'file:' || !allowed)) {
    target.pathname = location.protocol === 'file:' ? '/' : location.pathname;
    target.search = ''; target.hash = ''; location.replace(target.href); return () => {};
  }
  let timer, notice, frame;
  const handler = e => {
    if (!preventSave || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || (e.key || '').toLowerCase() !== 's') return;
    e.preventDefault(); if (!document.body || e.repeat) return;
    if (!notice) {
      notice = document.createElement('div'); notice.setAttribute('role', 'status');
      notice.style.cssText = "position:fixed;left:50%;bottom:24px;z-index:2147483647;translate:-50% 0;max-width:calc(100% - 32px);padding:14px 20px;border-radius:16px;text-align:center;box-shadow:0 12px 30px rgba(31,42,77,.3);pointer-events:none;opacity:0;transition:opacity .25s;box-sizing:border-box";
      notice.style.background = background; notice.style.color = color; notice.style.font = font;
      document.body.append(notice);
    }
    notice.textContent = message; cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { notice.style.opacity = '1'; });
    clearTimeout(timer); timer = setTimeout(() => { notice.style.opacity = '0'; }, duration);
  };
  addEventListener('keydown', handler, true);
  return () => { removeEventListener('keydown', handler, true); clearTimeout(timer); cancelAnimationFrame(frame); notice?.remove(); };
})({"canonical":"https://example.com","allowedHosts":["preview.example.com"],"redirectCopies":false,"message":"My Website pages can't be saved","background":"#1f2a4d","color":"#ffffff"});
