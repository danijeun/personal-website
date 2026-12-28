// Marks the section being read in any contents list with `data-toc`:
// aria-current on that link, data-passed on the ones before it.
document.addEventListener("astro:page-load", () => {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-toc] a")];
  const targets = links.flatMap((a) => document.getElementById(a.hash.slice(1)) ?? []);
  if (!targets.length) return;
  let queued = false;
  const update = () => {
    queued = false;
    // A section counts as being read once its heading is 160px from the top.
    // Near the end of the page that mark slides down, because the last
    // headings can't scroll that far up.
    const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
    const mark = Math.max(160, innerHeight - remaining);
    let active = 0;
    targets.forEach((t, i) => {
      if (t.getBoundingClientRect().top < mark) active = i;
    });
    const current = links.findIndex((a) => a.hash === `#${targets[active].id}`);
    links.forEach((a, i) => {
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
      a.toggleAttribute("data-passed", i < current);
    });
  };
  const onScroll = () => {
    if (!queued) requestAnimationFrame(update);
    queued = true;
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  document.addEventListener(
    "astro:before-swap",
    () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    },
    { once: true },
  );
  update();
});
