const byId = id => document.getElementById(id);
const inputs = byId('inputs');
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0
});

function updateEstimate() {
  byId('error').hidden = inputs.checkValidity();
  if (!byId('error').hidden) return;

  const { waste, bundle, days, wage, burden, solar } = Object.fromEntries(
    Array.from(new FormData(inputs), ([key, value]) => [key, Number(value)])
  );
  const fieldArea = 2580 * (1 + waste / 100);
  const bundles = Math.ceil(fieldArea / 33.33);
  const field = Math.round(bundles * bundle);
  const materials = field + 750 + 1050 + 1350 + 1300 + 1050;
  const hours = 4 * days * 8;
  const wages = Math.round(hours * wage);
  const load = Math.round(wages * burden / 100);
  const labor = wages + load;
  const direct = materials + labor + 1500 + 820;
  const base = Math.round(direct / 0.75);
  const margin = base - direct;
  const all = base + Math.round(solar);

  byId('qty').textContent = bundles + ' bundles · ' + (fieldArea / 100).toFixed(2) + ' squares with waste';
  byId('hours').textContent = '4 workers · ' + Number(hours.toFixed(2)) + ' person-hours';
  const prices = { field, materials, wages, load, labor, direct, margin, base, pv: solar, all, quote: base, total: all };
  for (const [id, value] of Object.entries(prices)) {
    byId(id).textContent = dollars.format(value);
  }
}

inputs.addEventListener('input', updateEstimate);
inputs.addEventListener('reset', () => requestAnimationFrame(updateEstimate));
byId('layer').addEventListener('click', event => {
  const zones = byId('zones');
  zones.hidden = !zones.hidden;
  event.currentTarget.setAttribute('aria-pressed', String(!zones.hidden));
  event.currentTarget.textContent = zones.hidden ? 'Show outlines' : 'Hide outlines';
});
byId('print').addEventListener('click', () => window.print());
updateEstimate();
