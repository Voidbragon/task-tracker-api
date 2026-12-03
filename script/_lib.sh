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

start_app() {
  docker compose up --build --detach --wait app
}

in_app() {
  docker compose exec -T app "$@"
}

in_app_test() {
  docker compose exec -T -e DATABASE_NAME="$(sed -n 's/^DATABASE_NAME=//p' .env)_test" app "$@"
}
