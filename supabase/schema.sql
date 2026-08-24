-- AutoPatch Supabase Database Schema
-- Run this in your Supabase SQL Editor

-- 1. Enable pgvector extension for vector embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Audits Table (stores analysis history)
CREATE TABLE IF NOT EXISTS public.audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  source_language VARCHAR(50) NOT NULL,
  original_code TEXT NOT NULL,
  patched_code TEXT NOT NULL,
  severity_level VARCHAR(20) NOT NULL,
  vulnerability_type VARCHAR(100),
  cve_reference VARCHAR(50),
  explanation TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Known Vulnerabilities Table (for Scanner Agent vector search)
CREATE TABLE IF NOT EXISTS public.known_vulnerabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vulnerability_type VARCHAR(100) NOT NULL,
  cwe_id VARCHAR(20),
  description TEXT NOT NULL,
  vulnerable_pattern TEXT NOT NULL,
  severity_level VARCHAR(20) NOT NULL,
  remediation_guideline TEXT,
  embedding VECTOR(768)
);

-- 4. Vector Search RPC Function for cosine similarity lookup
CREATE OR REPLACE FUNCTION match_vulnerabilities (
  query_embedding VECTOR(768),
  match_threshold FLOAT DEFAULT 0.5,
  match_count INT DEFAULT 3
)
RETURNS TABLE (
  id UUID,
  vulnerability_type VARCHAR(100),
  cwe_id VARCHAR(20),
  description TEXT,
  vulnerable_pattern TEXT,
  severity_level VARCHAR(20),
  remediation_guideline TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    kv.id,
    kv.vulnerability_type,
    kv.cwe_id,
    kv.description,
    kv.vulnerable_pattern,
    kv.severity_level,
    kv.remediation_guideline,
    1 - (kv.embedding <=> query_embedding) AS similarity
  FROM public.known_vulnerabilities kv
  WHERE 1 - (kv.embedding <=> query_embedding) > match_threshold
  ORDER BY kv.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
