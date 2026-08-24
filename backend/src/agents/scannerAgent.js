import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';

// Pre-defined static database of common vulnerability patterns for fallback search
const FALLBACK_VULNERABILITY_DATABASE = [
  {
    vulnerability_type: 'SQL Injection',
    cwe_id: 'CWE-89',
    severity_level: 'High',
    description: 'Unsanitized user input concatenated directly into a database query string allowing unauthorized query execution.',
    remediation_guideline: 'Use parameterized queries, prepared statements, or an ORM.',
    patterns: [/SELECT.*FROM.*(\+|\$\{).*/i, /EXECUTE\s+IMMEDIATE/i, /cursor\.execute\(["'].*%s/i, /db\.query\(["'].*\+/i]
  },
  {
    vulnerability_type: 'Command Injection',
    cwe_id: 'CWE-78',
    severity_level: 'Critical',
    description: 'Passing untrusted user input directly into system shell commands (e.g. os.system, exec, child_process.exec).',
    remediation_guideline: 'Avoid executing system commands with raw strings. Use subprocess with argument lists or child_process.execFile.',
    patterns: [/os\.system\(.*(\+|\$\{).*/i, /exec\(.*(\+|\$\{).*/i, /child_process\.exec\(/i, /subprocess\.Popen\(.*shell\s*=\s*True/i, /eval\(/i]
  },
  {
    vulnerability_type: 'Cross-Site Scripting (XSS)',
    cwe_id: 'CWE-79',
    severity_level: 'Medium',
    description: 'Directly rendering untrusted input into HTML without proper encoding or escaping.',
    remediation_guideline: 'Sanitize HTML output using DOMPurify or escape HTML entities before rendering.',
    patterns: [/dangerouslySetInnerHTML/i, /response\.send\(.*<script>/i, /innerHTML\s*=/i, /document\.write\(/i]
  },
  {
    vulnerability_type: 'Path Traversal',
    cwe_id: 'CWE-22',
    severity_level: 'High',
    description: 'Using unvalidated file paths that allow user input to access restricted directory levels (e.g. ../../etc/passwd).',
    remediation_guideline: 'Validate and sanitize file paths using path.basename or path.resolve within safe root directories.',
    patterns: [/fs\.readFile\(.*req\.query/i, /open\(.*user_input/i, /path\.join\(.*req\.params/i]
  },
  {
    vulnerability_type: 'Hardcoded Secret / Credentials',
    cwe_id: 'CWE-798',
    severity_level: 'High',
    description: 'Hardcoded API keys, passwords, or authentication tokens in source code.',
    remediation_guideline: 'Store secrets in environment variables or a dedicated secrets manager (e.g. HashiCorp Vault, AWS Secrets Manager).',
    patterns: [/api_key\s*=\s*["'][A-Za-z0-9_\-]{16,}["']/i, /password\s*=\s*["'][^"']+["']/i, /secret\s*=\s*["'][^"']+["']/i, /AWS_SECRET_ACCESS_KEY/i]
  },
  {
    vulnerability_type: 'Insecure Deserialization',
    cwe_id: 'CWE-502',
    severity_level: 'Critical',
    description: 'Deserializing untrusted data without verification, leading to remote code execution.',
    remediation_guideline: 'Use safe serializers like JSON.parse or yaml.safeLoad. Avoid pickle.loads or serialize.unserialize on untrusted input.',
    patterns: [/pickle\.loads/i, /yaml\.load\([^,)]+\)/i, /unserialize\(/i]
  }
];

export async function scanCode(code, language) {
  console.log('🔍 [Scanner Agent] Starting code analysis...');
  const geminiApiKey = process.env.GEMINI_API_KEY;

  // 1. Try Supabase pgvector vector search if configured & API key available
  if (isSupabaseConfigured && geminiApiKey) {
    try {
      const ai = new GoogleGenerativeAI(geminiApiKey);
      const model = ai.getGenerativeModel({ model: 'text-embedding-004' });
      const embeddingResponse = await model.embedContent(code);

      const embedding = embeddingResponse.embedding.values;

      const { data: matches, error } = await supabase.rpc('match_vulnerabilities', {
        query_embedding: embedding,
        match_threshold: 0.5,
        match_count: 2
      });

      if (!error && matches && matches.length > 0) {
        console.log(`✅ [Scanner Agent] Found pgvector match: ${matches[0].vulnerability_type}`);
        return {
          vulnerabilityType: matches[0].vulnerability_type,
          cweId: matches[0].cwe_id || 'CWE-Unknown',
          severity: matches[0].severity_level || 'High',
          description: matches[0].description,
          remediationGuideline: matches[0].remediation_guideline,
          matchedPattern: matches[0].vulnerable_pattern,
          source: 'pgvector_similarity'
        };
      }
    } catch (vectorErr) {
      console.warn('⚠️ [Scanner Agent] Vector search failed or table empty, falling back to rule engine:', vectorErr.message);
    }
  }

  // 2. Rule-based static pattern match engine
  for (const vuln of FALLBACK_VULNERABILITY_DATABASE) {
    for (const pattern of vuln.patterns) {
      if (pattern.test(code)) {
        console.log(`✅ [Scanner Agent] Rule match detected: ${vuln.vulnerability_type}`);
        return {
          vulnerabilityType: vuln.vulnerability_type,
          cweId: vuln.cwe_id,
          severity: vuln.severity_level,
          description: vuln.description,
          remediationGuideline: vuln.remediation_guideline,
          matchedPattern: pattern.toString(),
          source: 'static_pattern_match'
        };
      }
    }
  }

  // Default fallback if no explicit vulnerability pattern triggered
  return {
    vulnerabilityType: 'Potential Code Quality & Security Risk',
    cweId: 'CWE-699',
    severity: 'Medium',
    description: 'Code contains potential unvalidated inputs, raw execution pathways, or insecure configuration practices.',
    remediationGuideline: 'Review input validation, error handling, and authorization checks.',
    matchedPattern: 'General Security Audit Requirement',
    source: 'heuristics'
  };
}
