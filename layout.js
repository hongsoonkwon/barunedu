/* 모든 페이지가 함께 쓰는 헤더 · 상단 배너(탭) · 푸터.
   메뉴나 연락처를 바꿀 때는 이 파일만 수정하면 됩니다. */
(() => {
  const PHONE = '000-0000-0000';
  const EMAIL = 'info@example.kr';

  /* tabs: 상단 배너 탭과 드롭다운에 함께 표시 / sub: 드롭다운에만 표시 */
  const MENU = [
    { label: '교육원 소개', desc: '이론이 아닌, 몸이 기억하는 교육', tabs: [
      ['인사말·비전', 'about.html'], ['강사진 소개', 'team.html'], ['교육시설 안내', 'facility.html'], ['오시는 길', 'location.html']] },
    { label: '교육과정', desc: '대상과 환경에 맞춘 전문 안전교육', tabs: [['교육과정', 'courses.html'], ['골든타임 4단계', 'cpr.html']], sub: [
      ['심폐소생술 및 AED', 'courses.html#cpr'], ['기본 응급처치', 'courses.html#firstaid'], ['어린이안전교육', 'courses.html#child'], ['기관 맞춤형 교육', 'courses.html#custom'], ['골든타임 4단계', 'cpr.html']] },
    { label: '교육 신청 안내', desc: '교육 방식과 확정된 일정을 확인하세요', tabs: [
      ['방문 · 출강 안내', 'guide.html'], ['확정 교육 일정', 'schedule.html']] },
    { label: '교육 활동', desc: '교육 현장 · 교육 실적 · 교육 후기', tabs: [['교육 현장', 'activity.html'], ['교육 실적', 'record.html']] },
    { label: '수료증 안내', desc: '발급 대상과 기준, 절차 안내', tabs: [['수료증 안내', 'cert.html']] },
    { label: '고객지원', desc: '궁금한 점을 빠르게 확인하세요', tabs: [['자주 묻는 질문', 'support.html']] },
  ];

  /* 메뉴에는 없고 빨간 '교육 신청' 버튼으로만 들어가는 독립 페이지 */
  const APPLY = { label: '교육 신청', desc: '희망 일정 접수 후 협의를 거쳐 확정합니다', tabs: [['교육 신청', 'apply.html']] };

  const here = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') + '.html';
  const current = [...MENU, APPLY].find(g => g.tabs.some(([, url]) => url === here));
  const cur = url => url === here ? ' aria-current="page"' : '';
  const shield = '<svg viewBox="0 0 64 72" aria-hidden="true"><use href="#shield"/></svg>';
  const brand = `${shield}<span><b>바른안전교육원</b><i>BARUN SAFETY EDUCATION CENTER</i></span>`;

  const menuHtml = MENU.map(g => {
    const sub = g.sub || (g.tabs.length > 1 ? g.tabs : []);
    return `<li${sub.length ? ' class="has-sub"' : ''}><a href="${g.tabs[0][1]}"${g === current ? ' class="active"' : ''}${cur(g.tabs[0][1])}>${g.label}</a>${
      sub.length ? `<div class="sub">${sub.map(([t, u]) => `<a href="${u}"${cur(u)}>${t}</a>`).join('')}</div>` : ''}</li>`;
  }).join('');

  const define = (name, html) => customElements.define(name, class extends HTMLElement {
    connectedCallback() { if (!this.firstChild) this.innerHTML = html; }
  });

  define('site-header', `
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <symbol id="shield" viewBox="0 0 64 72">
        <path class="sh-body" d="M32 2 60 11v25c0 17-12 28-28 34C16 64 4 53 4 36V11z"/>
        <path class="sh-cross" d="M27 20h10v13h13v10H37v13H27V43H14V33h13z"/>
      </symbol>
    </svg>
    <div class="progress" aria-hidden="true"></div>
    <header id="header">
      <div class="wrap nav">
        <a href="index.html" class="brand" aria-label="바른안전교육원 홈">${brand}</a>
        <nav id="menu" aria-label="주요 메뉴"><a href="apply.html" class="btn btn-red btn-lg menu-cta"${cur('apply.html')}><b>교육 신청</b><span>→</span></a><ul>${menuHtml}</ul></nav>
        <a href="apply.html" class="btn btn-red nav-cta magnetic"${cur('apply.html')}>교육 신청</a>
        <button id="burger" aria-label="메뉴 열기" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>
    </header>`);

  define('page-hero', current ? `
    <div class="page-hero">
      <div class="hero-grid" aria-hidden="true"></div>
      <div class="wrap">
        <div class="page-head"><p class="page-title">${current.label}</p><p class="page-desc">${current.desc}</p></div>
        ${current === APPLY ? '' : `<nav class="tabs" aria-label="${current.label} 하위 메뉴">${current.tabs.map(([t, u]) => `<a href="${u}"${cur(u)}>${t}</a>`).join('')}</nav>`}
      </div>
    </div>` : '');

  define('site-footer', `
    <footer>
      <div class="wrap foot">
        <div class="foot-brand">
          <div class="brand light">${brand}</div>
          <p>올바른 안전교육, 생명을 지키는 첫걸음</p>
        </div>
        <div class="foot-info">
          <p>대표 · 사업자등록번호 · 주소 (확정 후 게시) · TEL ${PHONE} · ${EMAIL}</p>
          <p>개인정보처리방침 (확정 후 게시) · <a href="location.html">찾아오시는 길</a></p>
          <p>© 2026 Barun Safety Education Center. All rights reserved.</p>
        </div>
      </div>
    </footer>
    ${here === 'apply.html' ? '' : '<a href="apply.html" class="fab magnetic" aria-label="교육 신청">신청</a>'}`);
})();
