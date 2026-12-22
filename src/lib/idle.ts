/** Runs `start` once the page has loaded and the browser has nothing better to do. */
export function whenIdle(start: () => void): () => void {
  let timer = 0;
  let idle = 0;
  const wait = () => {
    if ("requestIdleCallback" in window) idle = requestIdleCallback(start, { timeout: 2000 });
    else timer = setTimeout(start, 300) as unknown as number;
  };
  if (document.readyState === "complete") wait();
  else window.addEventListener("load", wait, { once: true });
  return () => {
    window.removeEventListener("load", wait);
    clearTimeout(timer);
    if (idle) cancelIdleCallback(idle);
  };
}
