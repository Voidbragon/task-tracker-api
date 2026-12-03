cd "$(dirname "$0")/.." || exit 1

random_secret() {
  head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n'
}

ensure_env_file() {
  if [ -f .env ]; then
    return
  fi
  sed \
    -e "s/^POSTGRES_PASSWORD=\$/POSTGRES_PASSWORD=$(random_secret)/" \
    -e "s/^DATABASE_PASSWORD=\$/DATABASE_PASSWORD=$(random_secret)/" \
    .env.example > .env
}

in_tools() {
  docker compose run --rm --quiet-pull tools "$@"
}
