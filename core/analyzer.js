'use strict';

const SECURITY_RULES = [
  { id: 'DL001', name: 'Running as root', severity: 'critical', pattern: /USER\s+root/i, message: 'Container runs as root user. Use a non-root user instead.' },
  { id: 'DL002', name: 'Hardcoded secret', severity: 'critical', pattern: /(PASSWORD|SECRET|API_KEY|TOKEN)\s*=\s*["'][^"']+["']/i, message: 'Hardcoded secret detected in ENV or ARG.' },
  { id: 'DL003', name: 'Latest tag', severity: 'medium', pattern: /FROM\s+\S+:latest/i, message: 'Using :latest tag is not recommended for reproducibility.' },
  { id: 'DL004', name: 'No USER directive', severity: 'high', pattern: null, message: 'No USER directive found. Container may run as root.' },
  { id: 'DL005', name: 'Exposed sensitive port', severity: 'high', pattern: /EXPOSE\s+(22|23|3306|5432|27017|6379)\b/i, message: 'Sensitive port exposed.' },
  { id: 'DL006', name: 'Curl pipe bash', severity: 'critical', pattern: /curl\s+.*\|\s*(bash|sh)/i, message: 'Piping curl to shell is a security risk.' },
  { id: 'DL007', name: 'ADD instead of COPY', severity: 'low', pattern: /^\s*ADD\s+/im, message: 'Prefer COPY over ADD for clarity.' },
  { id: 'DL008', name: 'No HEALTHCHECK', severity: 'medium', pattern: null, message: 'No HEALTHCHECK instruction found.' },
  { id: 'DL009', name: 'Apt-get without cleanup', severity: 'low', pattern: /apt-get\s+install(?!.*--no-install-recommends)/i, message: 'Use --no-install-recommends and clean up apt cache.' },
  { id: 'DL010', name: 'Large base image', severity: 'info', pattern: /FROM\s+(ubuntu|debian|centos|fedora):/i, message: 'Consider using alpine or slim base images.' },
  { id: 'DL011', name: 'Wildcard COPY', severity: 'medium', pattern: /COPY\s+\.\s+\./i, message: 'Copying entire context may include unnecessary files.' },
  { id: 'DL012', name: 'No .dockerignore', severity: 'info', pattern: null, message: 'Ensure .dockerignore exists to reduce build context.' },
];

class DockerLens {
  constructor(opts = {}) {
    this.rules = SECURITY_RULES;
    this.customRules = opts.customRules || [];
  }

  analyze(dockerfile) {
    const lines = dockerfile.split('\n');
    const issues = [];
    const stages = [];
    const layers = [];
    let hasUser = false;
    let hasHealthcheck = false;
    let hasFrom = false;
    let baseImages = [];
    let totalSizeEstimate = 0;

    lines.forEach((line, i) => {
      const lineNum = i + 1;
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;

      // Parse FROM
      const fromMatch = trimmed.match(/^FROM\s+(.+)/i);
      if (fromMatch) {
        hasFrom = true;
        const image = fromMatch[1].trim();
        baseImages.push({ line: lineNum, image });
        stages.push({ name: image, line: lineNum });
        totalSizeEstimate += image.includes('alpine') ? 5 : image.includes('slim') ? 50 : 100;
      }

      // Parse RUN
      const runMatch = trimmed.match(/^RUN\s+(.+)/i);
      if (runMatch) {
        layers.push({ type: 'RUN', command: runMatch[1], line: lineNum });
        totalSizeEstimate += 10;
      }

      // Parse COPY/ADD
      const copyMatch = trimmed.match(/^(COPY|ADD)\s+(.+)/i);
      if (copyMatch) {
        layers.push({ type: copyMatch[1].toUpperCase(), source: copyMatch[2], line: lineNum });
        totalSizeEstimate += 5;
      }

      // Parse USER
      if (/^USER\s+/i.test(trimmed)) {
        hasUser = true;
      }

      // Parse HEALTHCHECK
      if (/^HEALTHCHECK/i.test(trimmed)) {
        hasHealthcheck = true;
      }

      // Parse EXPOSE
      const exposeMatch = trimmed.match(/^EXPOSE\s+(.+)/i);
      if (exposeMatch) {
        layers.push({ type: 'EXPOSE', ports: exposeMatch[1], line: lineNum });
      }

      // Parse ENV
      const envMatch = trimmed.match(/^ENV\s+(.+)/i);
      if (envMatch) {
        layers.push({ type: 'ENV', vars: envMatch[1], line: lineNum });
      }

      // Check security rules
      for (const rule of this.rules) {
        if (rule.pattern && rule.pattern.test(trimmed)) {
          issues.push({ rule: rule.id, name: rule.name, severity: rule.severity, line: lineNum, message: rule.message, code: trimmed });
        }
      }
    });

    // Check for missing USER
    if (!hasUser) {
      issues.push({ rule: 'DL004', name: 'No USER directive', severity: 'high', line: 0, message: 'No USER directive found. Container may run as root.', code: '' });
    }

    // Check for missing HEALTHCHECK
    if (!hasHealthcheck) {
      issues.push({ rule: 'DL008', name: 'No HEALTHCHECK', severity: 'medium', line: 0, message: 'No HEALTHCHECK instruction found.', code: '' });
    }

    // Calculate health score
    const criticalCount = issues.filter(i => i.severity === 'critical').length;
    const highCount = issues.filter(i => i.severity === 'high').length;
    const mediumCount = issues.filter(i => i.severity === 'medium').length;
    const lowCount = issues.filter(i => i.severity === 'low').length;

    let healthScore = 100;
    healthScore -= criticalCount * 25;
    healthScore -= highCount * 15;
    healthScore -= mediumCount * 5;
    healthScore -= lowCount * 2;
    healthScore = Math.max(0, Math.min(100, healthScore));

    return {
      issues,
      healthScore,
      stats: {
        total: issues.length,
        critical: criticalCount,
        high: highCount,
        medium: mediumCount,
        low: lowCount,
        lines: lines.length,
        stages: stages.length,
        layers: layers.length,
        baseImages: baseImages.length,
        estimatedSize: totalSizeEstimate + ' MB'
      },
      stages,
      layers,
      baseImages
    };
  }

  analyzeCompose(compose) {
    // Basic docker-compose analysis
    const issues = [];
    let services = 0;
    try {
      // Simple YAML-like parsing
      const lines = compose.split('\n');
      lines.forEach((line, i) => {
        if (/^\s{2}\w+:/i.test(line) && !line.includes('image:') && !line.includes('build:')) {
          // Could be a service
        }
        if (/privileged:\s*true/i.test(line)) {
          issues.push({ severity: 'critical', line: i + 1, message: 'Privileged mode enabled', rule: 'COMPOSE_PRIVILEGED' });
        }
        if (/network_mode:\s*host/i.test(line)) {
          issues.push({ severity: 'high', line: i + 1, message: 'Host network mode used', rule: 'COMPOSE_HOST_NET' });
        }
      });
      services = (compose.match(/^\s{2}\w+:/gm) || []).length;
    } catch (e) {
      // Ignore parse errors
    }
    return { issues, services };
  }

  getRules() {
    return [...this.rules, ...this.customRules];
  }
}

const advanced = require('./advanced.js');

// Add advanced methods to DockerLens
DockerLens.prototype.analyzeImageSize = function(dockerfile) { return advanced.analyzeImageSize(dockerfile); };
DockerLens.prototype.securityPosture = function(issues) { return advanced.securityPosture(issues); };
DockerLens.prototype.cacheEfficiency = function(dockerfile) { return advanced.cacheEfficiency(dockerfile); };
DockerLens.prototype.cisCompliance = function(dockerfile) { return advanced.cisCompliance(dockerfile); };
DockerLens.prototype.layerDependencyGraph = function(dockerfile) { return advanced.layerDependencyGraph(dockerfile); };
DockerLens.prototype.generateAdvancedReport = function(dockerfile) {
  const analysis = this.analyze(dockerfile);
  return {
    analysis,
    imageSize: this.analyzeImageSize(dockerfile),
    security: this.securityPosture(analysis.issues),
    cache: this.cacheEfficiency(dockerfile),
    compliance: this.cisCompliance(dockerfile),
    graph: this.layerDependencyGraph(dockerfile)
  };
};

DockerLens.advanced = advanced;

module.exports = { DockerLens, SECURITY_RULES };