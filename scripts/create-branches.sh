#!/usr/bin/env bash
# scripts/create-branches.sh
# ──────────────────────────────────────────────────────────────
# Lit BACKLOG.md, extrait les noms de branches feature/US-XX-*
# et les crée depuis la branche develop.
#
# Usage :
#   chmod +x scripts/create-branches.sh
#   ./scripts/create-branches.sh
# ──────────────────────────────────────────────────────────────

set -euo pipefail

BACKLOG_FILE="$(cd "$(dirname "$0")/.." && pwd)/BACKLOG.md"
BASE_BRANCH="develop"

# ── Vérifications préalables ──────────────────────────────────

if [[ ! -f "$BACKLOG_FILE" ]]; then
  echo "❌  BACKLOG.md introuvable : $BACKLOG_FILE" >&2
  exit 1
fi

if ! git rev-parse --git-dir > /dev/null 2>&1; then
  echo "❌  Ce script doit être exécuté dans un dépôt git." >&2
  exit 1
fi

if ! git show-ref --verify --quiet "refs/heads/$BASE_BRANCH"; then
  echo "❌  La branche '$BASE_BRANCH' n'existe pas. Créez-la d'abord :" >&2
  echo "    git checkout -b $BASE_BRANCH" >&2
  exit 1
fi

# ── Extraction des branches depuis BACKLOG.md ─────────────────

mapfile -t BRANCHES < <(
  grep -E '^\*\*Branche git\s*:\*\*' "$BACKLOG_FILE" \
  | sed -E 's/^\*\*Branche git\s*:\*\*\s*//' \
  | tr -d '`' \
  | xargs
)

if [[ ${#BRANCHES[@]} -eq 0 ]]; then
  echo "⚠️   Aucune ligne '**Branche git :**' trouvée dans BACKLOG.md." >&2
  exit 1
fi

echo "📋  ${#BRANCHES[@]} branche(s) trouvée(s) dans BACKLOG.md"
echo "🌿  Branche de base : $BASE_BRANCH"
echo "────────────────────────────────────────"

# ── Création des branches ─────────────────────────────────────

CREATED=0
SKIPPED=0

for BRANCH in "${BRANCHES[@]}"; do
  if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
    echo "⏭   Déjà existante : $BRANCH"
    (( SKIPPED++ )) || true
  else
    git branch "$BRANCH" "$BASE_BRANCH"
    echo "✅  Créée : $BRANCH"
    (( CREATED++ )) || true
  fi
done

echo "────────────────────────────────────────"
echo "✔   $CREATED branche(s) créée(s), $SKIPPED ignorée(s) (existait déjà)."
echo ""
echo "Pour pousser toutes les branches sur le remote :"
echo "    git push --all origin"
