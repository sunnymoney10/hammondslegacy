const form = document.querySelector('#budget');
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function updateEstimate() {
  const values = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, Number(value)]));
  const principal = values.price - values.down;
  const months = values.term * 12;
  const rate = values.rate / 1200;
  const loan = rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months;
  const other = (values.tax + values.insurance) / 12 + values.utilities + values.maintenance + values.fees + values.travel;
  const cash = values.down + values.closing;
  const valid = form.checkValidity() && principal >= 0 && Number.isFinite(loan + other) && Number.isFinite(cash);
  for (const [id, amount] of Object.entries({ total: loan + other, loan, other, cash })) {
    document.getElementById(id).textContent = valid ? dollars.format(amount) : '—';
  }
  const share = valid && loan + other > 0 ? loan / (loan + other) * 100 : 0;
  document.getElementById('bar-loan').style.width = share + '%';
  document.getElementById('bar-other').style.width = (valid ? 100 - share : 0) + '%';
  document.querySelector('#note').textContent = valid ? 'Based on the figures entered.' : principal < 0 ? 'Down payment exceeds the purchase price.' : 'Check the highlighted inputs to see your estimate.';
}

form.addEventListener('input', updateEstimate);
form.addEventListener('submit', event => event.preventDefault());
updateEstimate();
