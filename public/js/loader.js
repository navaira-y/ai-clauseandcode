document.documentElement.classList.add('has-js');
requestAnimationFrame(function () {
  requestAnimationFrame(function () {
    document.documentElement.classList.add('loaded');
  });
});
