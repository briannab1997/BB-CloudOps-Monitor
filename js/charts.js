const CloudCharts = (() => {
  function renderUptimeChart(container, values) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const spread = Math.max(max - min, 0.01);

    container.innerHTML = values.map((value, index) => {
      const height = 28 + ((value - min) / spread) * 170;
      const color = value < 99.9 ? "#ef4444" : value < 99.95 ? "#f59e0b" : "#2563eb";
      return `<div class="bar" title="Hour ${index + 1}: ${value}%" style="height:${height}px;background:${color}"></div>`;
    }).join("");
  }

  return {
    renderUptimeChart
  };
})();
