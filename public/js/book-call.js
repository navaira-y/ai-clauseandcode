(function () {
  var urls = {
    en: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1N0hqLZzUhGglp7uledSaSn9poeD5KJ6XHDVAieU_MRovEV6Uv0-qJ_p8p5BzOTENFBkYS66HZ?gv=true',
    fr: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1X8F0PDrwXFU7H_dHT1d9i7cr2IbkbH8V6vOHN6JgaExKUYm3GSOroiFaL1hpGk4laHeBTobbl?gv=true',
  };
  var frame = document.getElementById('bookCallFrame');

  document.querySelectorAll('[data-cal-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-cal-lang]').forEach(function (x) {
        x.classList.toggle('is-active', x === b);
      });
      frame.src = urls[b.dataset.calLang];
    });
  });
})();
