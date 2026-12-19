import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GooeyNav from './GooeyNav';

/* Builds the GooeyNav from the existing #site-nav links, so script.js scroll-spy keeps working. */
const links = [...document.querySelectorAll('#site-nav a')];
const items = links.map(a => ({ label: a.textContent.trim(), href: a.getAttribute('href') }));
const readTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
const readActive = () => Math.max(0, links.findIndex(a => a.classList.contains('is-active')));
const readSize = () => (window.innerWidth < 1220 ? 'sm' : 'md');

function App() {
  const [index, setIndex] = useState(readActive);
  const [theme, setTheme] = useState(readTheme);
  const [size, setSize] = useState(readSize);

  useEffect(() => {
    const spy = new MutationObserver(() => setIndex(readActive()));
    links.forEach(a => spy.observe(a, { attributes: true, attributeFilter: ['class'] }));
    const themeWatch = new MutationObserver(() => setTheme(readTheme()));
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const onResize = () => setSize(readSize());
    window.addEventListener('resize', onResize);
    return () => {
      spy.disconnect();
      themeWatch.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <GooeyNav
      items={items}
      activeIndex={index}
      onChange={setIndex}
      theme={theme}
      size={size}
      frame
      color={theme === 'dark' ? '#b9a5ff' : '#6d4fd6'}
      colors={['#a78bfa', '#c084fc', '#f0abfc', '#93c5fd']}
      particleCount={15}
      spread={56}
      animationTime={600}
      timeVariance={300}
      gooeyness={0.5}
      wobble={0.5}
      hoverEffect
    />
  );
}

const host = document.getElementById('gooey-root');
if (host && items.length) createRoot(host).render(<App />);
