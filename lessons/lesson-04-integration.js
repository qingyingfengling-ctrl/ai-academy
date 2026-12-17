(() => {
  const frame = document.getElementById('lesson-four-frame');
  const course = document.getElementById('lesson-04');
  let resizeObserver;

  function integrateLesson() {
    const lesson = frame.contentDocument;
    const sidebar = lesson?.querySelector('aside');
    if (!sidebar || sidebar.parentElement.tagName === 'DETAILS') return;

    // Keep the course package intact on disk, with its own styles and storage.
    const outline = lesson.createElement('details');
    const summary = lesson.createElement('summary');
    summary.textContent = '本讲章节目录';
    outline.append(summary);
    sidebar.before(outline);
    outline.append(sidebar);

    const style = lesson.createElement('style');
    style.textContent = `
      html { scroll-behavior: auto; }
      details:has(> aside) { margin: 0 0 16px; border: 1px solid #dbe4ef; border-radius: 10px; }
      details:has(> aside) > summary { cursor: pointer; padding: 10px 14px; color: #183a5b; font-weight: 650; }
      details > aside { position: static; width: auto; max-height: 360px; padding: 12px 16px; }
      main { margin: 0 auto; padding: 0 0 24px; }
    `;
    lesson.head.append(style);

    const resize = () => {
      if (!course.hidden) frame.style.height = Math.ceil(lesson.body.getBoundingClientRect().height) + 'px';
    };
    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(lesson.body);
    resize();
    updateProgress();

    sidebar.querySelector('nav').addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      const target = link && lesson.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      outline.open = false;
      resize();
      const top = window.scrollY + frame.getBoundingClientRect().top + target.getBoundingClientRect().top;
      const stickyHeader = matchMedia('(max-width: 760px)').matches ? document.querySelector('aside').offsetHeight : 0;
      window.scrollTo(0, Math.max(0, top - stickyHeader - 12));
    });
  }
  frame.addEventListener('load', integrateLesson);
  if (frame.contentDocument?.readyState === 'complete') integrateLesson();

  window.addEventListener('storage', event => {
    if (event.key === 'AI-Academy-Lesson04-v1' || event.key === null) updateProgress();
  });
})();
