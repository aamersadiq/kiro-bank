#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

const inputPath = process.argv[2];
const outputPath = process.argv[3];

if (!inputPath || !outputPath) {
  fail('Usage: node ua-tour-analyze.js <input.json> <output.json>');
}

let data;
try {
  data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
} catch (e) {
  fail(`Failed to read/parse input file: ${e.message}`);
}

const nodes = Array.isArray(data.nodes) ? data.nodes : [];
const edges = Array.isArray(data.edges) ? data.edges : [];
const layers = Array.isArray(data.layers) ? data.layers : [];

const nodeById = new Map();
for (const n of nodes) nodeById.set(n.id, n);

// ---------- A & B: Fan-in / Fan-out ----------
const fanIn = new Map();
const fanOut = new Map();
for (const n of nodes) {
  fanIn.set(n.id, 0);
  fanOut.set(n.id, 0);
}
for (const e of edges) {
  if (fanOut.has(e.source)) fanOut.set(e.source, fanOut.get(e.source) + 1);
  if (fanIn.has(e.target)) fanIn.set(e.target, fanIn.get(e.target) + 1);
}

const fanInRanking = [...fanIn.entries()]
  .map(([id, count]) => ({ id, fanIn: count, name: nodeById.get(id) ? nodeById.get(id).name : id }))
  .sort((a, b) => b.fanIn - a.fanIn)
  .slice(0, 20);

const fanOutRanking = [...fanOut.entries()]
  .map(([id, count]) => ({ id, fanOut: count, name: nodeById.get(id) ? nodeById.get(id).name : id }))
  .sort((a, b) => b.fanOut - a.fanOut)
  .slice(0, 20);

// ---------- C: Entry Point Candidates ----------
const ENTRY_FILENAMES = new Set([
  'index.ts', 'index.js', 'main.ts', 'main.js', 'app.ts', 'app.js', 'server.ts', 'server.js',
  'mod.rs', 'main.go', 'main.py', 'main.rs', 'manage.py', 'app.py', 'wsgi.py', 'asgi.py',
  'run.py', '__main__.py', 'Application.java', 'Main.java', 'Program.cs', 'config.ru',
  'index.php', 'App.swift', 'Application.kt', 'main.cpp', 'main.c'
]);

const fanOutValues = [...fanOut.values()].sort((a, b) => a - b);
const fanInValues = [...fanIn.values()].sort((a, b) => a - b);

function percentileThreshold(sortedArr, percentileFromTop) {
  if (sortedArr.length === 0) return 0;
  const idx = Math.max(0, Math.floor(sortedArr.length * (1 - percentileFromTop)));
  return sortedArr[idx];
}

const fanOutTop10PctThreshold = percentileThreshold(fanOutValues, 0.10);
const fanInBottom25PctThreshold = sortedBottom25(fanInValues);

function sortedBottom25(sortedArr) {
  if (sortedArr.length === 0) return 0;
  const idx = Math.max(0, Math.floor(sortedArr.length * 0.25) - 1);
  return sortedArr[Math.min(idx, sortedArr.length - 1)];
}

function isRootOrOneLevelDeep(filePath) {
  if (!filePath) return false;
  const normalized = filePath.replace(/\\/g, '/');
  const parts = normalized.split('/').filter(Boolean);
  return parts.length <= 2;
}

const entryScores = [];
for (const n of nodes) {
  let score = 0;
  const fp = n.filePath || '';
  const baseName = path.basename(fp);
  const isRoot = fp.split(/[\\/]/).filter(Boolean).length === 1;

  if (n.type === 'document') {
    if (baseName.toLowerCase() === 'readme.md' && isRoot) {
      score += 5;
    } else if (baseName.toLowerCase().endsWith('.md') && isRoot) {
      score += 2;
    }
  } else if (n.type === 'file' || n.type === 'config') {
    if (ENTRY_FILENAMES.has(baseName)) score += 3;
    if (isRootOrOneLevelDeep(fp)) score += 1;
    if ((fanOut.get(n.id) || 0) >= fanOutTop10PctThreshold && (fanOut.get(n.id) || 0) > 0) score += 1;
    if ((fanIn.get(n.id) || 0) <= fanInBottom25PctThreshold) score += 1;
  }

  if (score > 0) {
    entryScores.push({ id: n.id, score, name: n.name, summary: n.summary || '' });
  }
}

entryScores.sort((a, b) => b.score - a.score);
const entryPointCandidates = entryScores.slice(0, 5);

// ---------- D: BFS from top code entry point ----------
const codeEntryCandidate = entryScores.find(c => {
  const n = nodeById.get(c.id);
  return n && n.type !== 'document';
});

const bfsEdgeTypes = new Set(['imports', 'calls']);
const adjacency = new Map();
for (const n of nodes) adjacency.set(n.id, []);
for (const e of edges) {
  if (bfsEdgeTypes.has(e.type) && adjacency.has(e.source)) {
    adjacency.get(e.source).push(e.target);
  }
}

let bfsTraversal = { startNode: null, order: [], depthMap: {}, byDepth: {} };
if (codeEntryCandidate) {
  const startNode = codeEntryCandidate.id;
  const visited = new Set([startNode]);
  const order = [startNode];
  const depthMap = { [startNode]: 0 };
  const queue = [startNode];
  let qi = 0;
  while (qi < queue.length) {
    const current = queue[qi++];
    const depth = depthMap[current];
    const neighbors = adjacency.get(current) || [];
    for (const nb of neighbors) {
      if (!visited.has(nb)) {
        visited.add(nb);
        depthMap[nb] = depth + 1;
        order.push(nb);
        queue.push(nb);
      }
    }
  }
  const byDepth = {};
  for (const [id, depth] of Object.entries(depthMap)) {
    if (!byDepth[depth]) byDepth[depth] = [];
    byDepth[depth].push(id);
  }
  bfsTraversal = { startNode, order, depthMap, byDepth };
}

// ---------- E: Non-code file inventory ----------
const nonCodeFiles = {
  documentation: [],
  infrastructure: [],
  data: [],
  config: []
};
for (const n of nodes) {
  if (n.type === 'document') {
    nonCodeFiles.documentation.push({ id: n.id, name: n.name, summary: n.summary || '' });
  } else if (n.type === 'service' || n.type === 'pipeline' || n.type === 'resource') {
    nonCodeFiles.infrastructure.push({ id: n.id, name: n.name, type: n.type, summary: n.summary || '' });
  } else if (n.type === 'table' || n.type === 'schema' || n.type === 'endpoint') {
    nonCodeFiles.data.push({ id: n.id, name: n.name, type: n.type, summary: n.summary || '' });
  } else if (n.type === 'config') {
    nonCodeFiles.config.push({ id: n.id, name: n.name, summary: n.summary || '' });
  }
}

// ---------- F: Tightly coupled clusters ----------
const edgeSet = new Set(edges.map(e => `${e.source}=>${e.target}:${e.type}`));
function hasEdge(a, b, type) {
  return edgeSet.has(`${a}=>${b}:${type}`);
}

const bidirTypes = ['imports', 'calls'];
const pairScore = new Map(); // key: sorted pair, value: edgeCount

const undirectedEdgeCount = new Map();
for (const e of edges) {
  const key = [e.source, e.target].sort().join('|');
  undirectedEdgeCount.set(key, (undirectedEdgeCount.get(key) || 0) + 1);
}

const bidirPairs = [];
for (const type of bidirTypes) {
  const forward = edges.filter(e => e.type === type);
  for (const e of forward) {
    if (hasEdge(e.target, e.source, type)) {
      bidirPairs.push([e.source, e.target].sort().join('|'));
    }
  }
}
const uniqueBidirPairs = [...new Set(bidirPairs)];

// Build initial clusters from bidirectional pairs
const clusterList = uniqueBidirPairs.map(pairKey => new Set(pairKey.split('|')));

// Expand: add nodes connecting to 2+ existing cluster members
function edgeCountBetween(a, b) {
  const key1 = `${a}=>${b}`;
  const key2 = `${b}=>${a}`;
  let count = 0;
  for (const e of edges) {
    if ((e.source === a && e.target === b) || (e.source === b && e.target === a)) count++;
  }
  return count;
}

for (const cluster of clusterList) {
  let changed = true;
  let iterations = 0;
  while (changed && cluster.size < 5 && iterations < 10) {
    changed = false;
    iterations++;
    const candidateCounts = new Map();
    for (const e of edges) {
      const memberSource = cluster.has(e.source);
      const memberTarget = cluster.has(e.target);
      if (memberSource && !memberTarget) {
        candidateCounts.set(e.target, (candidateCounts.get(e.target) || 0) + 1);
      } else if (memberTarget && !memberSource) {
        candidateCounts.set(e.source, (candidateCounts.get(e.source) || 0) + 1);
      }
    }
    for (const [candidate, count] of candidateCounts.entries()) {
      if (count >= 2 && cluster.size < 5) {
        cluster.add(candidate);
        changed = true;
      }
    }
  }
}

// Dedupe clusters (subset/equal)
const dedupedClusters = [];
const seenSets = new Set();
for (const cluster of clusterList) {
  const arr = [...cluster].sort();
  const key = arr.join('|');
  if (seenSets.has(key)) continue;
  // check if this is a subset of an already-added cluster
  let isSubset = false;
  for (const existing of dedupedClusters) {
    if (arr.every(id => existing.nodes.includes(id))) {
      isSubset = true;
      break;
    }
  }
  if (isSubset) continue;
  seenSets.add(key);
  let edgeCount = 0;
  for (const e of edges) {
    if (arr.includes(e.source) && arr.includes(e.target)) edgeCount++;
  }
  dedupedClusters.push({ nodes: arr, edgeCount });
}

dedupedClusters.sort((a, b) => b.edgeCount - a.edgeCount);
const clusters = dedupedClusters.slice(0, 10);

// ---------- G: Layer list ----------
const layerList = layers.map(l => ({ id: l.id, name: l.name, description: l.description }));

// ---------- H: Node summary index ----------
const nodeSummaryIndex = {};
for (const n of nodes) {
  nodeSummaryIndex[n.id] = { name: n.name, type: n.type, summary: n.summary || '' };
}

const result = {
  scriptCompleted: true,
  entryPointCandidates,
  fanInRanking,
  fanOutRanking,
  bfsTraversal,
  nonCodeFiles,
  clusters,
  layers: { count: layerList.length, list: layerList },
  nodeSummaryIndex,
  totalNodes: nodes.length,
  totalEdges: edges.length
};

try {
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
} catch (e) {
  fail(`Failed to write output file: ${e.message}`);
}

console.log(`Analysis complete. Wrote results to ${outputPath}`);
process.exit(0);
