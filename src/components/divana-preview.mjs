export function divanaPreview(base) {
  return `<div class="divana-preview" data-divana-preview>
    <div class="divana-preview-toolbar">
      <a href="https://divanamusic.com/">divanamusic.com <span aria-hidden="true">↗</span></a>
      <button type="button" data-divana-scroll hidden>Scroll preview <span aria-hidden="true">↓</span></button>
    </div>
    <div class="divana-preview-window" data-divana-window role="region" aria-label="Scrollable Divana Music website preview" tabindex="0">
      <section class="divana-preview-hero">
        <img src="${base}media/divana-preview-hero.jpg" alt="DJ Divana performing live" width="900" height="506" loading="lazy" decoding="async">
        <div>
          <p>Divana Music</p>
          <h4>DJ classes<br><em>tuned</em> to you.</h4>
          <span>Amsterdam · Online worldwide</span>
        </div>
      </section>
      <section class="divana-preview-about">
        <div>
          <h5>Meet <em>Navid.</em></h5>
          <p>Personalised one-to-one DJ sessions, shaped around your gear, genre and goals.</p>
        </div>
        <img src="${base}media/divana-preview-instructor.jpg" alt="Navid Divana, DJ instructor in Amsterdam" width="346" height="430" loading="lazy" decoding="async">
      </section>
      <section class="divana-preview-classes">
        <h5>Pick your <em>pace.</em></h5>
        <ul><li>Intro DJ Class</li><li>Three Classes</li><li>Five Classes</li></ul>
        <a href="https://divanamusic.com/#pricing">See classes on Divana Music <span aria-hidden="true">↗</span></a>
      </section>
    </div>
  </div>`;
}
