(function () {
  var urls = {
    en: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1N0hqLZzUhGglp7uledSaSn9poeD5KJ6XHDVAieU_MRovEV6Uv0-qJ_p8p5BzOTENFBkYS66HZ?gv=true'
  };
  var frUrl = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1X8F0PDrwXFU7H_dHT1d9i7cr2IbkbH8V6vOHN6JgaExKUYm3GSOroiFaL1hpGk4laHeBTobbl?gv=true';
  var frame = document.getElementById('bookCallFrame');
  var iframeWrap = document.getElementById('bookCallEmbedWrap');
  var frBtnWrap = document.getElementById('bookCallFrBtnWrap');
  var frBtnMounted = false;

  function mountFrButton() {
    if (frBtnMounted) return;
    var render = function () {
      if (window.calendar && calendar.schedulingButton) {
        calendar.schedulingButton.load({
          url: frUrl,
          color: '#039BE5',
          label: 'Réserver un rendez-vous',
          target: document.getElementById('bookCallFrBtn'),
        });
        frBtnMounted = true;
      } else {
        setTimeout(render, 150);
      }
    };
    render();
  }

  document.querySelectorAll('[data-cal-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-cal-lang]').forEach(function (x) {
        x.classList.toggle('is-active', x === b);
      });
      if (b.dataset.calLang === 'fr') {
        iframeWrap.style.display = 'none';
        frBtnWrap.style.display = 'block';
        mountFrButton();
      } else {
        frBtnWrap.style.display = 'none';
        iframeWrap.style.display = '';
        frame.src = urls[b.dataset.calLang];
      }
    });
  });
})();
