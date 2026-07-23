'use strict';
const fs = require('fs');
const path = require('path');

function fail(msg) {
  console.error('ERROR: ' + msg);
  process.exit(1);
}

const inputPath = process.argv[2];
const outputPath = process.argv[3];
if (!inputPath || !outputPath) fail('Usage: node ua-arch-analyze.js <input.json> <output.json>');

let raw;
try {
  raw = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
} catch (e) {
  fail('Failed to read/parse input JSON: ' + e.message);
}

const fileNodes = raw.fileNodes || [];
const importEdges = raw.importEdges || [];
const allEdges = raw.allEdges || [];

if (fileNodes.length === 0) fail('No fileNodes provided');

const nodeById = new Map(fileNodes.map(n => [n.id, n]));

// --- A. Directory Grouping ---
function dirOf(filePath) {
  const idx = filePath.lastIndexOf('/');
  return idx === -1 ? '' : filePath.slice(0, idx + 1);
}

const filePaths = fileNodes.map(n => n.filePath || n.name || '');

function commonPrefix(paths) {
  if (paths.length === 0) return '';
  let prefix = dirOf(paths[0]);
  for (const p of paths.slice(1)) {
    const d = dirOf(p);
    let i = 0;
    while (i < prefix.length && i < d.length && prefix[i] === d[i]) i++;
    prefix = prefix.slice(0, i);
  }
  // trim to last full segment
  const lastSlash = prefix.lastIndexOf('/');
  return lastSlash === -1 ? '' : prefix.slice(0, lastSlash + 1);
}

const prefix = commonPrefix(filePaths);

function groupKeyFor(filePath) {
  let rest = filePath.startsWith(prefix) ? filePath.slice(prefix.length) : filePath;
  const parts = rest.split('/');
  if (parts.length > 1) {
    return parts[0];
  }
  // flat file directly in prefix dir (or root) - group by extension pattern
  const name = parts[0];
  if (/\.test\.|\.spec\.|_test\.|Test\.|_spec\./.test(name)) return 'test';
  if (/\.config\./.test(name) || /^config/i.test(name)) return 'config';
  const extMatch = name.match(/\.([a-zA-Z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : 'other';
  return ext || 'root';
}

const directoryGroups = {};
for (const n of fileNodes) {
  const key = groupKeyFor(n.filePath || n.name || '');
  if (!directoryGroups[key]) directoryGroups[key] = [];
  directoryGroups[key].push(n.id);
}

// --- B. Node Type Grouping ---
const nodeTypeGroups = {};
for (const n of fileNodes) {
  const t = n.type || 'unknown';
  if (!nodeTypeGroups[t]) nodeTypeGroups[t] = [];
  nodeTypeGroups[t].push(n.id);
}

// --- C. Import Adjacency Matrix ---
const fanOut = {};
const fanIn = {};
const adjacency = {};
for (const n of fileNodes) {
  fanOut[n.id] = 0;
  fanIn[n.id] = 0;
  adjacency[n.id] = new Set();
}
for (const e of importEdges) {
  if (!nodeById.has(e.source) || !nodeById.has(e.target)) continue;
  fanOut[e.source] = (fanOut[e.source] || 0) + 1;
  fanIn[e.target] = (fanIn[e.target] || 0) + 1;
  adjacency[e.source].add(e.target);
}

function groupOf(id) {
  const n = nodeById.get(id);
  if (!n) return null;
  return groupKeyFor(n.filePath || n.name || '');
}

const groupImportsFrom = {}; // group -> set of groups it imports from
const groupImportedBy = {}; // group -> set of groups that import it
for (const g of Object.keys(directoryGroups)) {
  groupImportsFrom[g] = new Set();
  groupImportedBy[g] = new Set();
}
for (const e of importEdges) {
  if (!nodeById.has(e.source) || !nodeById.has(e.target)) continue;
  const gs = groupOf(e.source);
  const gt = groupOf(e.target);
  if (gs && gt && gs !== gt) {
    groupImportsFrom[gs].add(gt);
    groupImportedBy[gt].add(gs);
  }
}

// --- D. Cross-Category Dependency Analysis ---
const crossCategoryMap = new Map();
for (const e of allEdges) {
  const s = nodeById.get(e.source);
  const t = nodeById.get(e.target);
  if (!s || !t) continue;
  if (s.type === t.type && e.type === 'imports') continue; // handled elsewhere, but still count if types differ is main goal
  const key = s.type + '->' + t.type + '::' + e.type;
  crossCategoryMap.set(key, (crossCategoryMap.get(key) || 0) + 1);
}
const crossCategoryEdges = [];
for (const [key, count] of crossCategoryMap.entries()) {
  const [typesPart, edgeType] = key.split('::');
  const [fromType, toType] = typesPart.split('->');
  if (fromType === toType) continue; // only cross-category
  crossCategoryEdges.push({ fromType, toType, edgeType, count });
}

// --- E. Inter-Group Import Frequency ---
const interGroupMap = new Map();
for (const e of importEdges) {
  if (!nodeById.has(e.source) || !nodeById.has(e.target)) continue;
  const gs = groupOf(e.source);
  const gt = groupOf(e.target);
  if (!gs || !gt || gs === gt) continue;
  const key = gs + '->' + gt;
  interGroupMap.set(key, (interGroupMap.get(key) || 0) + 1);
}
const interGroupImports = [];
for (const [key, count] of interGroupMap.entries()) {
  const [from, to] = key.split('->');
  interGroupImports.push({ from, to, count });
}

// --- F. Intra-Group Import Density ---
const intraGroupDensity = {};
for (const g of Object.keys(directoryGroups)) {
  let internalEdges = 0;
  let totalEdges = 0;
  for (const e of importEdges) {
    if (!nodeById.has(e.source) || !nodeById.has(e.target)) continue;
    const gs = groupOf(e.source);
    const gt = groupOf(e.target);
    if (gs === g || gt === g) {
      totalEdges++;
      if (gs === g && gt === g) internalEdges++;
    }
  }
  intraGroupDensity[g] = {
    internalEdges,
    totalEdges,
    density: totalEdges > 0 ? +(internalEdges / totalEdges).toFixed(3) : 0
  };
}

// --- G. Directory Pattern Matching ---
const dirPatternMap = {
  routes: 'api', api: 'api', controllers: 'api', endpoints: 'api', handlers: 'api',
  services: 'service', core: 'service', lib: 'service', domain: 'service', logic: 'service',
  models: 'data', db: 'data', data: 'data', persistence: 'data', repository: 'data', entities: 'data',
  components: 'ui', views: 'ui', pages: 'ui', ui: 'ui', layouts: 'ui', screens: 'ui',
  middleware: 'middleware', plugins: 'middleware', interceptors: 'middleware', guards: 'middleware',
  utils: 'utility', helpers: 'utility', common: 'utility', shared: 'utility', tools: 'utility',
  config: 'config', constants: 'config', env: 'config', settings: 'config',
  __tests__: 'test', test: 'test', tests: 'test', spec: 'test', specs: 'test',
  types: 'types', interfaces: 'types', schemas: 'types', contracts: 'types', dtos: 'types',
  hooks: 'hooks',
  store: 'state', state: 'state', reducers: 'state', actions: 'state', slices: 'state',
  assets: 'assets', static: 'assets', public: 'assets',
  migrations: 'data',
  management: 'config', commands: 'config',
  templatetags: 'utility',
  signals: 'service',
  serializers: 'api',
  cmd: 'entry',
  internal: 'service',
  pkg: 'utility',
  dto: 'types', request: 'types', response: 'types',
  entity: 'data',
  controller: 'api',
  routers: 'api',
  composables: 'service',
  blueprints: 'api',
  mailers: 'service', jobs: 'service', channels: 'service',
  bin: 'entry',
  docs: 'documentation', documentation: 'documentation', wiki: 'documentation',
  deploy: 'infrastructure', deployment: 'infrastructure', infra: 'infrastructure', infrastructure: 'infrastructure',
  k8s: 'infrastructure', kubernetes: 'infrastructure', helm: 'infrastructure', charts: 'infrastructure',
  terraform: 'infrastructure', tf: 'infrastructure',
  docker: 'infrastructure',
  sql: 'data', database: 'data', schema: 'data'
};

const patternMatches = {};
for (const g of Object.keys(directoryGroups)) {
  if (dirPatternMap[g]) {
    patternMatches[g] = dirPatternMap[g];
  } else if (g === '.github' || g === '.gitlab' || g === '.circleci') {
    patternMatches[g] = 'ci-cd';
  } else if (g === '.claude') {
    patternMatches[g] = 'documentation';
  }
}

// file-level pattern overrides
const fileLevelPattern = {};
for (const n of fileNodes) {
  const fp = n.filePath || '';
  const base = fp.split('/').pop() || '';
  if (/\.test\.|\.spec\.|^test_|_test\.go$|Test\.java$|_spec\.rb$|Test\.php$|Tests\.cs$/.test(base)) {
    fileLevelPattern[n.id] = 'test';
  } else if (/\.d\.ts$/.test(base)) {
    fileLevelPattern[n.id] = 'types';
  } else if (base === 'index.ts' || base === 'index.js' || base === '__init__.py') {
    fileLevelPattern[n.id] = 'entry';
  } else if (base === 'manage.py') {
    fileLevelPattern[n.id] = 'entry';
  } else if (base === 'wsgi.py' || base === 'asgi.py') {
    fileLevelPattern[n.id] = 'config';
  } else if (base === 'main.go' && fp.includes('cmd/')) {
    fileLevelPattern[n.id] = 'entry';
  } else if ((base === 'main.rs' || base === 'lib.rs') && fp.startsWith('src/')) {
    fileLevelPattern[n.id] = 'entry';
  } else if (base === 'Application.java' || base === 'Program.cs') {
    fileLevelPattern[n.id] = 'entry';
  } else if (base === 'config.ru') {
    fileLevelPattern[n.id] = 'entry';
  } else if (['Cargo.toml', 'go.mod', 'Gemfile', 'pom.xml', 'build.gradle', 'composer.json'].includes(base)) {
    fileLevelPattern[n.id] = 'config';
  } else if (base === 'Dockerfile' || /^docker-compose\./.test(base)) {
    fileLevelPattern[n.id] = 'infrastructure';
  } else if (/\.tf$|\.tfvars$/.test(base)) {
    fileLevelPattern[n.id] = 'infrastructure';
  } else if (fp.startsWith('.github/workflows/') || base === '.gitlab-ci.yml' || base === 'Jenkinsfile') {
    fileLevelPattern[n.id] = 'ci-cd';
  } else if (/\.sql$/.test(base)) {
    fileLevelPattern[n.id] = 'data';
  } else if (/\.graphql$|\.gql$|\.proto$/.test(base)) {
    fileLevelPattern[n.id] = 'types';
  } else if (/\.md$|\.rst$/.test(base)) {
    fileLevelPattern[n.id] = 'documentation';
  } else if (base === 'Makefile') {
    fileLevelPattern[n.id] = 'infrastructure';
  } else if (n.type === 'config') {
    fileLevelPattern[n.id] = 'config';
  } else if (n.type === 'document') {
    fileLevelPattern[n.id] = 'documentation';
  }
}

// --- H. Deployment Topology Detection ---
const allFilePaths = fileNodes.map(n => n.filePath || '');
const hasDockerfile = allFilePaths.some(p => /(^|\/)Dockerfile(\.|$)/.test(p));
const hasCompose = allFilePaths.some(p => /docker-compose/.test(p));
const hasK8s = allFilePaths.some(p => /(^|\/)(k8s|kubernetes|helm|charts)\//.test(p));
const hasTerraform = allFilePaths.some(p => /\.tf$|\.tfvars$|terraform/.test(p));
const hasCI = allFilePaths.some(p => /^\.github\/workflows\//.test(p) || /\.gitlab-ci\.yml$/.test(p) || /Jenkinsfile$/.test(p));
const infraFiles = allFilePaths.filter(p =>
  /(^|\/)Dockerfile(\.|$)/.test(p) || /docker-compose/.test(p) ||
  /(^|\/)(k8s|kubernetes|helm|charts)\//.test(p) || /\.tf$|\.tfvars$/.test(p) ||
  /^\.github\/workflows\//.test(p) || /\.gitlab-ci\.yml$/.test(p) || /Jenkinsfile$/.test(p) ||
  /(^|\/)Makefile$/.test(p)
);

// --- I. Data Pipeline Detection ---
const schemaFiles = allFilePaths.filter(p => /\.sql$|\.graphql$|\.gql$|\.proto$|\.prisma$/.test(p));
const migrationFiles = allFilePaths.filter(p => /migrations\//.test(p));
const dataModelFiles = fileNodes.filter(n => {
  const g = groupOf(n.id);
  return ['models', 'data', 'entities', 'entity'].includes(g);
}).map(n => n.filePath);
const apiHandlerFiles = fileNodes.filter(n => {
  const g = groupOf(n.id);
  return ['routes', 'api', 'controllers', 'endpoints', 'handlers'].includes(g);
}).map(n => n.filePath);

// --- J. Documentation Coverage ---
const docFilePaths = fileNodes.filter(n => n.type === 'document').map(n => n.filePath || '');
const groupsList = Object.keys(directoryGroups);
let groupsWithDocs = 0;
const undocumentedGroups = [];
for (const g of groupsList) {
  const hasReadme = directoryGroups[g].some(id => {
    const n = nodeById.get(id);
    return n && /readme/i.test(n.name || '');
  });
  const hasReferencingDoc = docFilePaths.some(dp => dp.toLowerCase().includes(g.toLowerCase()));
  if (hasReadme || hasReferencingDoc) {
    groupsWithDocs++;
  } else {
    undocumentedGroups.push(g);
  }
}
const totalGroups = groupsList.length;
const coverageRatio = totalGroups > 0 ? +(groupsWithDocs / totalGroups).toFixed(2) : 0;

// --- K. Dependency Direction ---
const dependencyDirection = [];
const seenPairs = new Set();
for (const g of groupsList) {
  for (const other of groupsList) {
    if (g === other) continue;
    const pairKey = [g, other].sort().join('|');
    if (seenPairs.has(pairKey)) continue;
    const ab = interGroupMap.get(g + '->' + other) || 0;
    const ba = interGroupMap.get(other + '->' + g) || 0;
    if (ab === 0 && ba === 0) continue;
    seenPairs.add(pairKey);
    if (ab > ba) {
      dependencyDirection.push({ dependent: g, dependsOn: other });
    } else if (ba > ab) {
      dependencyDirection.push({ dependent: other, dependsOn: g });
    }
  }
}

// --- fileStats ---
const filesPerGroup = {};
for (const g of Object.keys(directoryGroups)) filesPerGroup[g] = directoryGroups[g].length;
const nodeTypeCounts = {};
for (const t of Object.keys(nodeTypeGroups)) nodeTypeCounts[t] = nodeTypeGroups[t].length;

const results = {
  scriptCompleted: true,
  directoryGroups,
  nodeTypeGroups,
  crossCategoryEdges,
  interGroupImports,
  intraGroupDensity,
  patternMatches,
  fileLevelPattern,
  deploymentTopology: {
    hasDockerfile,
    hasCompose,
    hasK8s,
    hasTerraform,
    hasCI,
    infraFiles
  },
  dataPipeline: {
    schemaFiles,
    migrationFiles,
    dataModelFiles,
    apiHandlerFiles
  },
  docCoverage: {
    groupsWithDocs,
    totalGroups,
    coverageRatio,
    undocumentedGroups
  },
  dependencyDirection,
  fileStats: {
    totalFileNodes: fileNodes.length,
    filesPerGroup,
    nodeTypeCounts
  },
  fileFanIn: fanIn,
  fileFanOut: fanOut
};

try {
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
} catch (e) {
  fail('Failed to write output JSON: ' + e.message);
}

console.log('Analysis complete. Wrote results to ' + outputPath);
process.exit(0);
