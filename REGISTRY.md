# Sir registry

The build reads one commit from sir-sh/workflows. The public /workflows page searches YAML workflows, agent integrations and widget presets. GET /api/workflows preserves source, revision and workflows and adds an optional pieces array. Each entry has a kind, id, version, title, description, path, sourceUrl, downloadUrl and manifest. The manifest is the original JSON string. Preserve its bytes so Sir can verify the pinned download.

Run `npm test` to exercise old and mixed catalogs and malformed input. Use `node scripts/fetch-workflows.js` for a fresh snapshot after merging registry changes. Production builds can fall back to the last snapshot on transport errors. A stale snapshot may omit new pieces. Merge registry packages before building the public site.

Contributions go through the [registry PR workflow](https://github.com/sir-sh/workflows/blob/main/PIECES.md). The website never runs code from manifests or collects credentials.
