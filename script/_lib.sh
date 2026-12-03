cd "$(dirname "$0")/.." || exit 1

random_secret() {
  head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n'
}

ensure_env_file() {
  if [ -f .env ]; then
    ensure_env_key JWT_SECRET "$(random_secret)"
    ensure_env_key JWT_TTL_SECONDS 3600
    ensure_env_key DEMO_LOGIN_ENABLED true
    return
  fi
  sed \
    -e "s/^POSTGRES_PASSWORD=\$/POSTGRES_PASSWORD=$(random_secret)/" \
    -e "s/^DATABASE_PASSWORD=\$/DATABASE_PASSWORD=$(random_secret)/" \
    -e "s/^JWT_SECRET=\$/JWT_SECRET=$(random_secret)/" \
    .env.example > .env
}

ensure_env_key() {
  if ! grep -q "^$1=" .env; then
    printf '%s=%s\n' "$1" "$2" >> .env
  fi
}

in_tools() {
  docker compose run --rm --quiet-pull tools "$@"
}
