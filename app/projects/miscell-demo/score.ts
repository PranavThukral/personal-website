import { model } from "./sample.json";
import { forward } from "./network";

export function score(inputs: number[]) {
  return forward(model, inputs).score;
}
