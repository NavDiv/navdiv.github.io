for (const dashboard of document.querySelectorAll('[data-hypno-demo]')) {
  const readings = [
    [44, '0.48', '3.7', '0.6'], [46, '0.61', '6.5', '0.9'], [45, '0.57', '4.4', '0.7'],
    [44, '0.46', '3.0', '0.4'], [42, '0.33', '1.2', '0.2'], [43, '0.42', '2.1', '0.4'],
  ];
  const cpu = dashboard.querySelector('[data-hypno-cpu]');
  const load = dashboard.querySelector('[data-hypno-load]');
  const down = dashboard.querySelector('[data-hypno-down]');
  const up = dashboard.querySelector('[data-hypno-up]');
  let sample = 0;

  setInterval(() => {
    if (document.hidden || dashboard.closest('[hidden]')) return;
    const [temperature, average, download, upload] = readings[sample];
    sample = (sample + 1) % readings.length;
    cpu.textContent = `${temperature} °C`;
    load.textContent = average;
    down.textContent = download;
    up.textContent = upload;
  }, 15000);
}
