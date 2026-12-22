export type Network = { hidden: number[][]; output: number[] };

function affine(weights: number[], inputs: number[]) {
  return inputs.reduce((sum, x, i) => sum + x * weights[i + 1], weights[0]);
}

export function forward(net: Network, inputs: number[]) {
  const hidden = net.hidden.map((w) => Math.tanh(affine(w, inputs)));
  const logit = affine(net.output, hidden);
  return { hidden, logit, score: 1 / (1 + Math.exp(-logit)) };
}
