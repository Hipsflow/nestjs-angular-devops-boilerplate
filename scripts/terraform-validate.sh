#!/usr/bin/env bash
set -euo pipefail

for directory in infra/bootstrap infra/terraform; do
  terraform -chdir="$directory" init -backend=false -input=false >/dev/null
  terraform -chdir="$directory" validate
done
