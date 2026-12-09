import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRecommendationScore, jaccard } from '../services/recommendation-score.mjs';

test('personal preferences increase the score of a matching game', () => {
  const matchingGame = calculateRecommendationScore({
    contentFit: 1,
    qualityFit: 0.8,
    popularityFit: 0.5,
    recencyFit: 0.25,
    hasPersonalData: true,
  });
  const nonMatchingGame = calculateRecommendationScore({
    contentFit: 0,
    qualityFit: 0.8,
    popularityFit: 0.5,
    recencyFit: 0.25,
    hasPersonalData: true,
  });

  assert.equal(matchingGame, 79);
  assert.equal(nonMatchingGame, 30);
  assert.ok(matchingGame > nonMatchingGame);
});

test('similar players contribute to the collaborative score', () => {
  const withoutCommunitySignal = calculateRecommendationScore({
    contentFit: 0.5,
    qualityFit: 0.8,
    popularityFit: 0.5,
    recencyFit: 0.25,
    hasPersonalData: true,
  });
  const withCommunitySignal = calculateRecommendationScore({
    collaborativeFit: 0.8,
    contentFit: 0.5,
    qualityFit: 0.8,
    popularityFit: 0.5,
    recencyFit: 0.25,
    hasPersonalData: true,
  });

  assert.equal(withoutCommunitySignal, 55);
  assert.equal(withCommunitySignal, 63);
  assert.ok(withCommunitySignal > withoutCommunitySignal);
});

test('the score is bounded between 0 and 99', () => {
  assert.equal(calculateRecommendationScore({ qualityFit: 2, popularityFit: 2, recencyFit: 2 }), 99);
  assert.equal(calculateRecommendationScore({ qualityFit: -1, popularityFit: -1, recencyFit: -1 }), 0);
});

test('identical sets have a Jaccard similarity of 1', () => {
  const genres = new Set(['RPG', 'Action', 'Open World']);
  assert.equal(jaccard(genres, new Set(['RPG', 'Action', 'Open World'])), 1);
});

test('partially overlapping sets have a similarity between 0 and 1', () => {
  const firstPlayer = new Set(['RPG', 'Action', 'Open World']);
  const secondPlayer = new Set(['Action', 'Open World', 'Shooter']);

  assert.equal(jaccard(firstPlayer, secondPlayer), 0.5);
  assert.equal(jaccard(secondPlayer, firstPlayer), 0.5);
});

test('sets without common elements have a similarity of 0', () => {
  assert.equal(jaccard(new Set(['RPG', 'Strategy']), new Set(['Racing', 'Sports'])), 0);
});

test('an empty set gives a similarity of 0 without division by zero', () => {
  assert.equal(jaccard(new Set(), new Set(['RPG'])), 0);
  assert.equal(jaccard(new Set(), new Set()), 0);
});
