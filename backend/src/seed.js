import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase, isSupabaseConfigured } from './config/supabase.js';
import dotenv from 'dotenv';

dotenv.config();

const SEED_VULNERABILITIES = [
  {
    vulnerability_type: 'SQL Injection',
    cwe_id: 'CWE-89',
    severity_level: 'High',
    description: 'Unsanitized user input concatenated directly into a database query string allowing unauthorized query execution.',
    vulnerable_pattern: "cursor.execute('SELECT * FROM users WHERE username = ' + user_input)",
    remediation_guideline: 'Use parameterized queries, prepared statements, or an ORM.'
  },
  {
    vulnerability_type: 'Command Injection',
    cwe_id: 'CWE-78',
    severity_level: 'Critical',
    description: 'Passing untrusted user input directly into system shell commands.',
    vulnerable_pattern: "os.system('ping -c 1 ' + host)",
    remediation_guideline: 'Avoid executing system commands with raw strings. Use subprocess with argument lists or child_process.execFile.'
  },
  {
    vulnerability_type: 'Cross-Site Scripting (XSS)',
    cwe_id: 'CWE-79',
    severity_level: 'Medium',
    description: 'Directly rendering untrusted input into HTML without proper encoding or escaping.',
    vulnerable_pattern: '<div dangerouslySetInnerHTML={{ __html: userInput }} />',
    remediation_guideline: 'Sanitize HTML output using DOMPurify or escape HTML entities before rendering.'
  },
  {
    vulnerability_type: 'Path Traversal',
    cwe_id: 'CWE-22',
    severity_level: 'High',
    description: 'Using unvalidated file paths that allow user input to access restricted directory levels.',
    vulnerable_pattern: "fs.readFile('/var/www/uploads/' + req.query.file)",
    remediation_guideline: 'Validate and sanitize file paths using path.basename or path.resolve within safe root directories.'
  },
  {
    vulnerability_type: 'Hardcoded Secret / Credentials',
    cwe_id: 'CWE-798',
    severity_level: 'High',
    description: 'Hardcoded API keys, passwords, or authentication tokens in source code.',
    vulnerable_pattern: 'const API_KEY = "AKIAIOSFODNN7EXAMPLE";',
    remediation_guideline: 'Store secrets in environment variables or a dedicated secrets manager.'
  }
];

async function seed() {
  console.log('🌱 Starting AutoPatch Database Seeding...');

  if (!isSupabaseConfigured) {
    console.error('❌ Supabase URL and Service Role Key must be set in backend/.env to run seed script.');
    process.exit(1);
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

  for (const vuln of SEED_VULNERABILITIES) {
    console.log(`Processing: ${vuln.vulnerability_type}...`);
    let embedding = null;

    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
        const textToEmbed = `${vuln.vulnerability_type} ${vuln.description} Code pattern: ${vuln.vulnerable_pattern}`;
        const embedRes = await model.embedContent(textToEmbed);
        embedding = embedRes.embedding.values;
        console.log(`  └─ Generated 768-dim vector embedding.`);
      } catch (err) {
        console.warn(`  └─ Vector embedding generation skipped/failed:`, err.message);
      }
    }

    const { error } = await supabase.from('known_vulnerabilities').upsert([{
      vulnerability_type: vuln.vulnerability_type,
      cwe_id: vuln.cwe_id,
      severity_level: vuln.severity_level,
      description: vuln.description,
      vulnerable_pattern: vuln.vulnerable_pattern,
      remediation_guideline: vuln.remediation_guideline,
      ...(embedding ? { embedding } : {})
    }]);

    if (error) {
      console.error(`  ❌ Error seeding ${vuln.vulnerability_type}:`, error.message);
    } else {
      console.log(`  ✅ Successfully seeded ${vuln.vulnerability_type}`);
    }
  }

  console.log('🎉 Seeding complete!');
  process.exit(0);
}

seed();
