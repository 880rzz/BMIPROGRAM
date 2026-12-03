(function () {
  'use strict';
  var section = document.querySelector('[data-featured-events]');
  if (!section) return;
  var grid = section.querySelector('[data-featured-grid]');
  var calendar = section.querySelector('[data-featured-calendar]');
  var cards = section.querySelectorAll('.hero-featured-item');
  var timer;

  function refreshFeaturedEvents() {
    window.clearTimeout(timer);
    var now = Date.now();
    var next = Infinity;
    cards.forEach(function (card) {
      var hasUpcomingSlot = false;
      card.querySelectorAll('time[datetime]').forEach(function (slot) {
        var start = Date.parse(slot.getAttribute('datetime'));
        var upcoming = Number.isFinite(start) && start > now;
        slot.hidden = !upcoming;
        if (upcoming) {
          hasUpcomingSlot = true;
          next = Math.min(next, start);
        }
      });
      card.hidden = !hasUpcomingSlot;
    });
    grid.hidden = !Number.isFinite(next);
    calendar.hidden = !grid.hidden;
    if (!grid.hidden) timer = window.setTimeout(refreshFeaturedEvents, Math.min(next - now, 86400000));
  }

  refreshFeaturedEvents();
  window.addEventListener('pageshow', refreshFeaturedEvents);
  document.addEventListener('visibilitychange', refreshFeaturedEvents);
})();
