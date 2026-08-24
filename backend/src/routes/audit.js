import express from 'express';
import { scanCode } from '../agents/scannerAgent.js';
import { verifyVulnerability } from '../agents/verifierAgent.js';
import { generatePatch } from '../agents/patcherAgent.js';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';

const router = express.Router();

// In-memory fallback history cache if Supabase DB is not connected
const memoryAuditHistory = [];

/**
 * POST /api/v1/audit/analyze
 * Main pipeline orchestration route: Scanner -> Verifier -> Patcher
 */
router.post('/analyze', async (req, res) => {
  const startTime = Date.now();
  try {
    const { code, language = 'javascript' } = req.body;

    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Property "code" is required and cannot be empty.'
      });
    }

    console.log(`\n🚀 [AutoPatch Pipeline] Processing new ${language} code submission (${code.length} chars)...`);

    // Step 1: Scanner Agent
    const scannerResult = await scanCode(code, language);

    // Step 2: Verifier Agent
    const verifierResult = await verifyVulnerability(scannerResult, code, language);

    // Step 3: Patcher Agent
    const patcherResult = await generatePatch(code, language, scannerResult, verifierResult);

    const executionTimeMs = Date.now() - startTime;

    const auditRecord = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      source_language: language,
      original_code: code,
      patched_code: patcherResult.patchedCode,
      severity_level: scannerResult.severity,
      vulnerability_type: scannerResult.vulnerabilityType,
      cwe_id: scannerResult.cweId,
      cve_reference: verifierResult.cveReference,
      explanation: patcherResult.explanation,
      created_at: new Date().toISOString(),
      execution_time_ms: executionTimeMs
    };

    // Store in Supabase if configured
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.from('audits').insert([{
          source_language: auditRecord.source_language,
          original_code: auditRecord.original_code,
          patched_code: auditRecord.patched_code,
          severity_level: auditRecord.severity_level,
          vulnerability_type: auditRecord.vulnerability_type,
          cve_reference: auditRecord.cve_reference,
          explanation: auditRecord.explanation
        }]).select();

        if (data && data[0]) {
          auditRecord.id = data[0].id;
          console.log(`💾 [Database] Audit saved to Supabase with ID: ${auditRecord.id}`);
        } else if (error) {
          console.warn('⚠️ [Database] Supabase insert warning:', error.message);
        }
      } catch (dbErr) {
        console.warn('⚠️ [Database] Could not save to Supabase:', dbErr.message);
      }
    }

    // Keep in local memory history too
    memoryAuditHistory.unshift(auditRecord);
    if (memoryAuditHistory.length > 50) memoryAuditHistory.pop();

    console.log(`🎉 [AutoPatch Pipeline] Completed successfully in ${executionTimeMs}ms!`);

    return res.json({
      success: true,
      auditId: auditRecord.id,
      timestamp: auditRecord.created_at,
      executionTimeMs,
      summary: {
        severity: auditRecord.severity_level,
        vulnerabilityType: auditRecord.vulnerability_type,
        cweId: auditRecord.cwe_id,
        cveReference: auditRecord.cve_reference,
        matchedPattern: scannerResult.matchedPattern,
        verificationNotes: verifierResult.verificationNotes
      },
      originalCode: auditRecord.original_code,
      patchedCode: auditRecord.patched_code,
      explanation: auditRecord.explanation
    });

  } catch (error) {
    console.error('❌ [AutoPatch Pipeline Error]:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'An error occurred while analyzing the code.'
    });
  }
});

/**
 * GET /api/v1/audit/history
 * Retrieves audit history records
 */
router.get('/history', async (req, res) => {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('audits')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (!error && data) {
        return res.json({ success: true, history: data });
      }
    } catch (err) {
      console.warn('⚠️ [Database] Error fetching from Supabase history:', err.message);
    }
  }

  return res.json({ success: true, history: memoryAuditHistory });
});

export default router;
