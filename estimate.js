const byId = id => document.getElementById(id);
const inputs = byId('inputs');
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0
});

function updateEstimate() {
  byId('error').hidden = inputs.checkValidity();
  if (!byId('error').hidden) return;

  const { waste, bundle, labor: roofing, employer, solar } = Object.fromEntries(
    Array.from(new FormData(inputs), ([key, value]) => [key, Number(value)])
  );
  const fieldArea = 2580 * (1 + waste / 100);
  const bundles = Math.ceil(fieldArea / 33.33);
  const field = Math.round(bundles * bundle);
  const materials = field + 750 + 1050 + 1350 + 1300 + 1050;
  const work = Math.round(roofing);
  const labor = work + Math.round(employer);
  const subtotal = materials + labor;
  const direct = subtotal + 1500 + 820;
  const directSolar = direct + Math.round(solar);
  const base = Math.round(direct / 0.75);
  const margin = base - direct;
  const all = base + Math.round(solar);

  byId('qty').textContent = bundles + ' bundles at $' + bundle + ' · ' + waste + '% waste';
  const prices = {
    field, materials, work, employer, labor, subtotal, direct, directSolar, margin, base, all,
    topMaterials: materials, calcMaterials: materials, topLabor: labor, headline: direct,
    withSolar: directSolar, pv: solar, licensedSolar: solar, licensedDirect: direct
  };
  byId('topSolar').textContent = '+' + dollars.format(solar);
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
