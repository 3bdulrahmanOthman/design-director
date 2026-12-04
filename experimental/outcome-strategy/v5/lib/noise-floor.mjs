// Noise floor for base-design quality (RUBRIC-1). An approximate bound for comparison, not a variance or significance estimate:
// there are only two runs per arm.
//
// Input: per dimension, the four Part A sample scores {BASELINE: [run1, run2], CANDIDATE: [run1, run2]}.
// bound(dimension)  = the largest absolute difference between any two of the four samples. No averaging, no pooling of dimensions.
// effect(dimension) = candidateFinal score minus frozen candidate Part A (run 1) score, for the same dimension.
// An improvement counts for a dimension only when effect > bound (strictly greater). Otherwise it is not counted as an improvement.
export const DIMENSIONS = ['userPathCompleteness', 'taskClarity', 'importantStateCoverage', 'evidenceSoundness', 'downstreamDesignImpact'];

export function noiseBound(samples) {
  const four = [...(samples?.BASELINE ?? []), ...(samples?.CANDIDATE ?? [])];
  if (four.length !== 4 || four.some((v) => !Number.isFinite(v))) return { error: 'noisefloor:need-four-finite-samples' };
  return { bound: Math.max(...four) - Math.min(...four) };
}

// partASamples: {dimension: {BASELINE:[a,b], CANDIDATE:[c,d]}}, candidateFinal: {dimension: score}.
// Returns one row per dimension. Rows are never combined.
export function improvementVerdicts(partASamples, candidateFinal) {
  return DIMENSIONS.map((dimension) => {
    const nb = noiseBound(partASamples?.[dimension]);
    if (nb.error) return { dimension, error: nb.error };
    const frozen = partASamples[dimension].CANDIDATE[0];
    const final = candidateFinal?.[dimension];
    if (!Number.isFinite(final)) return { dimension, error: 'noisefloor:missing-candidate-final-score' };
    const effect = final - frozen;
    return { dimension, bound: nb.bound, effect, improvement: effect > nb.bound };
  });
}
