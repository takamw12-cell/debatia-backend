#!/usr/bin/env bash
# Greffier automatique : consigne chaque écriture (Write/Edit) dans .royaume/journal.log.
# Lancé par le hook PostToolUse de .claude/settings.json. Ne bloque jamais : sort toujours en 0.

racine="${CLAUDE_PROJECT_DIR:-$(pwd)}"
journal="$racine/.royaume/journal.log"
mkdir -p "$racine/.royaume" 2>/dev/null || exit 0

entree=$(cat)

if command -v jq >/dev/null 2>&1; then
  outil=$(printf '%s' "$entree" | jq -r '.tool_name // "?"' 2>/dev/null)
  fichier=$(printf '%s' "$entree" | jq -r '.tool_input.file_path // .tool_input.notebook_path // "?"' 2>/dev/null)
  office=$(printf '%s' "$entree" | jq -r '.agent_type // empty' 2>/dev/null)
else
  outil=$(printf '%s' "$entree" | sed -n 's/.*"tool_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1)
  fichier=$(printf '%s' "$entree" | sed -n 's/.*"file_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1)
  office=""
fi

fichier="${fichier#"$racine"/}"
printf '[Greffier] %s %s %s%s\n' \
  "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "${outil:-?}" "${fichier:-?}" "${office:+ (office: $office)}" \
  >> "$journal" 2>/dev/null

exit 0
