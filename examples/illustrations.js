// Small teaching examples for the portfolio. All inputs are illustrative.
// These examples are separate from the original project code and data.
'use strict';

function coalition(otherMembers) {
  // A participant gets 10 points if the group reaches four and pays 3 to join.
  const payoff = (members, cost) => (members >= 4 ? 10 : 0) - cost;
  const join = payoff(otherMembers + 1, 3);
  const stay = payoff(otherMembers, 0);
  const reason = otherMembers === 3 ? 'Your entry makes the group succeed.'
    : otherMembers < 3 ? 'The group falls short even if you join.'
    : 'The group already succeeds without you.';
  return ['Join: ' + join + ' points  ·  Stay out: ' + stay + ' points', reason];
}

function priorities(weight) {
  // Compare two fictional plans on a common 0–100 scale.
  const score = (speed, resilience) => (speed * weight + resilience * (100 - weight)) / 100;
  const a = score(90, 40);
  const b = score(50, 80);
  const verdict = a === b ? 'The plans tie.' : a > b ? 'Plan A ranks first.' : 'Plan B ranks first.';
  return ['Plan A: ' + a + '  ·  Plan B: ' + b, verdict + ' The ranking switches as the weight on speed crosses 50%.'];
}

function evidence(observation) {
  // A simplified review gate for one fictional record. Never write back a change.
  const baseline = 'Berlin';
  if (observation === 'snippet') {
    return ['Keep ' + baseline + ' · Find a source', 'A search snippet is a lead. No source passage has been checked.'];
  }
  if (observation === 'changed') {
    return ['Keep ' + baseline + ' · Request review', 'The new source says Hamburg. Save the proposed change separately until a reviewer resolves the conflict.'];
  }
  return ['Keep ' + baseline + ' · Refresh evidence', 'The source agrees with the record. Update the evidence reference without changing the city.'];
}

function frustration(size) {
  // Adjacent signs should be opposite, including across the closing edge.
  const signs = Array.from({length: size}, (_, i) => i % 2 ? '−' : '+');
  const conflict = signs[0] === signs[size - 1];
  return [signs.join('   ') + '   →   ' + signs[0],
    conflict ? 'The last and first signs match. An odd loop must break the rule on at least one edge.'
             : 'The last and first signs differ. Every edge can satisfy the rule.'];
}

if (typeof document !== 'undefined') {
  function refreshExample(input) {
    const box = input.closest('[data-example]');
    if (!box) return;
    const functions = {coalition, priorities, evidence, frustration};
    const value = input.type === 'range' ? Number(input.value) : input.value;
    const [headline, explanation] = functions[box.dataset.example](value);
    const readout = box.querySelector('.reading');
    if (readout) readout.textContent = value + (input.dataset.unit || '');
    box.querySelector('output strong').textContent = headline;
    box.querySelector('output span').textContent = explanation;
  }
  document.addEventListener('input', event => refreshExample(event.target));
  document.addEventListener('change', event => refreshExample(event.target));
  // Project dialogs clone their markup on each open.
  const target = document.querySelector('.dialog-content');
  new MutationObserver(() => {
    target.querySelectorAll('[data-example] input, [data-example] select').forEach(refreshExample);
  }).observe(target, {childList: true});
}
