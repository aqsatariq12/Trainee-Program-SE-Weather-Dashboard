let tempChartInstance = null;

function renderChart(days) {
  const labels = days.map(d => {
    const dt = new Date(d.date);
    return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  });
  const maxTemps = days.map(d => d.day.maxtemp_c);
  const minTemps = days.map(d => d.day.mintemp_c);

  if (tempChartInstance) tempChartInstance.destroy();
  const ctx = document.getElementById('tempChart').getContext('2d');
  tempChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Max °C',
          data: maxTemps,
          backgroundColor: 'rgba(59,130,246,0.6)',
          borderRadius: 8, borderSkipped: false,
        },
        {
          label: 'Min °C',
          data: minTemps,
          backgroundColor: 'rgba(251,191,36,0.6)',
          borderRadius: 8, borderSkipped: false,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#94a3b8' } },
        y: { grid: { color: '#f0f4fb' }, ticks: { font: { size: 11 }, color: '#94a3b8' } }
      }
    }
  });
}
