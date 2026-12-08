/* Shared paper identities for the browser catalogue and the static page build. */
(function () {
  'use strict';
  const papers = {
    1: { title: 'Theory Fundamentals', duration: '1 hour 30 minutes', sections: 'Sections 1–8', level: 'AS Level' },
    2: { title: 'Fundamental Problem-solving and Programming Skills', duration: '2 hours', sections: 'Sections 9–12', level: 'AS Level' },
    3: { title: 'Advanced Theory', duration: '1 hour 30 minutes', sections: 'Sections 13–20', level: 'A Level' },
    4: { title: 'Practical', duration: '2 hours 30 minutes', sections: 'Sections 19–20 (with exclusions)', level: 'A Level' }
  };
  const sessions = [
    { year: 2026, name: 'May/June', code: 'mj', prefix: 's', shorthand: 'M/J' },
    ...[2025, 2024, 2023, 2022, 2021].flatMap(year => [
      { year, name: 'May/June', code: 'mj', prefix: 's', shorthand: 'M/J' },
      { year, name: 'October/November', code: 'on', prefix: 'w', shorthand: 'O/N' }
    ])
  ];
  const entries = Object.keys(papers).flatMap(n => sessions.flatMap(session => {
    const variants = session.year === 2021 && session.code === 'on' && n >= 3 ? [1, 2] : [1, 2, 3];
    const series = session.prefix + String(session.year).slice(-2);
    return variants.map(variant => {
      const component = n + variant;
      return {
        paper: Number(n), variant, component, session, series,
        key: `${series}_${component}`,
        slug: `9618-${component}-${session.code}-${session.year}`,
        title: `9618/${component} ${session.name} ${session.year}`
      };
    });
  }));
  const catalogue = { papers, sessions, entries };
  if (typeof module === 'object' && module.exports) module.exports = catalogue;
  else window.PaperCatalog = catalogue;
})();
