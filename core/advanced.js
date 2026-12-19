'use strict';

// Image size optimization analyzer
function analyzeImageSize(dockerfile) {
  const lines = dockerfile.split('\n');
  let totalSize = 0;
  const layers = [];
  const optimizations = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('FROM')) {
      const img = trimmed.replace(/^FROM\s+/i, '').trim();
      const size = img.includes('alpine') ? 5 : img.includes('slim') ? 50 : img.includes('scratch') ? 0 : 100;
      totalSize += size;
      layers.push({ type: 'base', image: img, size });
      if (!img.includes('alpine') && !img.includes('slim') && !img.includes('scratch')) {
        optimizations.push({ type: 'BASE_IMAGE', message: `Consider using alpine/slim variant of ${img}`, savings: '50-95MB' });
      }
    }
    if (trimmed.startsWith('RUN')) {
      totalSize += 10;
      layers.push({ type: 'run', command: trimmed, size: 10 });
      if (/apt-get.*install/i.test(trimmed) && !/rm\s+-rf/i.test(trimmed)) {
        optimizations.push({ type: 'APT_CACHE', message: 'Clean apt cache in same RUN layer', savings: '10-50MB' });
      }
      if (/npm\s+install/i.test(trimmed) && !/--production/i.test(trimmed)) {
        optimizations.push({ type: 'NPM_DEVDEPS', message: 'Use --production flag for npm install', savings: '20-100MB' });
      }
    }
    if (/^(COPY|ADD)\s+/i.test(trimmed)) {
      totalSize += 5;
      layers.push({ type: 'copy', source: trimmed, size: 5 });
    }
  }
  
  // Multi-stage build detection
  const fromCount = lines.filter(l => /^FROM/i.test(l.trim())).length;
  if (fromCount === 1) {
    optimizations.push({ type: 'MULTI_STAGE', message: 'Consider multi-stage build to reduce final image size', savings: '30-70%' });
  }
  
  return { totalSize: totalSize + ' MB', layers, optimizations, layerCount: layers.length, score: Math.max(0, 100 - optimizations.length * 10) };
}

// Security posture scoring
function securityPosture(issues) {
  const weights = { critical: 30, high: 20, medium: 10, low: 5, info: 2 };
  let score = 100;
  for (const issue of issues) {
    score -= weights[issue.severity] || 1;
  }
  score = Math.max(0, Math.min(100, score));
  const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';
  return { score, grade, criticalCount: issues.filter(i => i.severity === 'critical').length };
}

// Build cache efficiency
function cacheEfficiency(dockerfile) {
  const lines = dockerfile.split('\n');
  const orderedLayers = [];
  let cacheScore = 100;
  const issues = [];
  
  // Check if package files are copied before source
  const copyPackageIdx = lines.findIndex(l => /COPY.*package/i.test(l));
  const copySourceIdx = lines.findIndex(l => /COPY\s+\.\s+\./i.test(l));
  if (copyPackageIdx > copySourceIdx && copySourceIdx !== -1) {
    issues.push({ type: 'CACHE_ORDER', message: 'Copy package files before source for better cache utilization' });
    cacheScore -= 20;
  }
  
  // Check for combined RUN commands
  const runLines = lines.filter(l => /^RUN/i.test(l.trim()));
  if (runLines.length > 5) {
    issues.push({ type: 'TOO_MANY_RUNS', message: `${runLines.length} RUN commands - consider combining` });
    cacheScore -= 10;
  }
  
  return { cacheScore: Math.max(0, cacheScore), issues, runCount: runLines.length };
}

// Compliance checking (CIS Docker Benchmark)
function cisCompliance(dockerfile) {
  const checks = [
    { id: 'CIS-4.1', name: 'Non-root user', pass: /USER\s+\w+/i.test(dockerfile) && !/USER\s+root/i.test(dockerfile) },
    { id: 'CIS-4.6', name: 'HEALTHCHECK instruction', pass: /HEALTHCHECK/i.test(dockerfile) },
    { id: 'CIS-4.9', name: 'No secrets in ENV', pass: !/(PASSWORD|SECRET|API_KEY|TOKEN)\s*=/i.test(dockerfile) },
    { id: 'CIS-4.10', name: 'No sudo in RUN', pass: !/sudo\s/i.test(dockerfile) },
    { id: 'CIS-4.11', name: 'No setuid/setgid', pass: !/chmod.*[42][0-7]{3}/i.test(dockerfile) },
  ];
  const passed = checks.filter(c => c.pass).length;
  return { checks, passed, total: checks.length, score: Math.round((passed / checks.length) * 100) };
}

// Layer dependency graph
function layerDependencyGraph(dockerfile) {
  const lines = dockerfile.split('\n');
  const nodes = [];
  const edges = [];
  let currentStage = 0;
  
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (/^FROM/i.test(trimmed)) {
      currentStage++;
      nodes.push({ id: `stage-${currentStage}`, label: trimmed.replace(/^FROM\s+/i, ''), type: 'stage' });
    }
    if (/^COPY\s+--from=/i.test(trimmed)) {
      const fromMatch = trimmed.match(/--from=(\S+)/);
      if (fromMatch) edges.push({ from: fromMatch[1], to: `stage-${currentStage}`, type: 'copy-from' });
    }
  });
  
  return { nodes, edges, stages: currentStage };
}

module.exports = { analyzeImageSize, securityPosture, cacheEfficiency, cisCompliance, layerDependencyGraph };