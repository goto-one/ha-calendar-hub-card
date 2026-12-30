/* Custom element registration and HACS metadata. */
if (!customElements.get('ha-calendar-hub-card')) customElements.define('ha-calendar-hub-card', HaCalendarHubCard);
if (!customElements.get('ha-calendar-hub-card-editor')) customElements.define('ha-calendar-hub-card-editor', HaCalendarHubEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some(card => card.type === 'ha-calendar-hub-card')) {
  window.customCards.push({
    type: 'ha-calendar-hub-card',
    name: 'HA Calendar Hub Card',
    description: 'Visual calendar, waste collection and timeline card with a graphical editor.',
    preview: true,
    documentationURL: 'https://github.com/goto-one/ha-calendar-hub-card',
  });
}
console.info(`%c HA CALENDAR HUB CARD %c v${VERSION} `, 'background:#387dca;color:#fff;padding:3px 6px;border-radius:4px', 'color:#8cd0ff');
