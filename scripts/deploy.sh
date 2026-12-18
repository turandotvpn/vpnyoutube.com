#!/usr/bin/env sh
# Деплой статики: сборка + rsync на сервер.
# Адрес сервера и логин в репозитории не хранятся: читаются из .deploy.env
# (локальный файл, исключён в .gitignore). Образец — .deploy.env.example.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$ROOT_DIR"

if [ ! -f .deploy.env ]; then
  echo "Не найден .deploy.env с параметрами деплоя." >&2
  echo "Скопируйте .deploy.env.example в .deploy.env и заполните DEPLOY_TARGET." >&2
  exit 1
fi

# set -a экспортирует переменные из файла, чтобы они попали в rsync.
set -a
. ./.deploy.env
set +a

if [ -z "${DEPLOY_TARGET:-}" ]; then
  echo "DEPLOY_TARGET не задан в .deploy.env." >&2
  exit 1
fi

if [ -n "${DEPLOY_SSH_KEY:-}" ]; then
  SSH_CMD="ssh -i $DEPLOY_SSH_KEY"
else
  SSH_CMD="ssh"
fi

npm run build
# Эталон — ровно один каталог в назначении; --delete убирает удалённые файлы.
rsync -az --delete -e "$SSH_CMD" dist/ "$DEPLOY_TARGET"

echo "Деплой завершён."
