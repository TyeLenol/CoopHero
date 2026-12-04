#!/usr/bin/env bash
set -euo pipefail

IMAGE_NAME="coophero-site"
CONTAINER_NAME="coophero-site-container"
HOST_PORT="8080"
CONTAINER_PORT="80"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# "dev" mode serves the files straight from this folder, so edits show up
# on browser refresh without rebuilding. Usage: ./run_coophero_docker.sh dev
MODE="${1:-}"
USE_SUDO_DOCKER="0"

docker_cmd() {
  if [[ "${USE_SUDO_DOCKER}" == "1" ]]; then
    sudo docker "$@"
  else
    docker "$@"
  fi
}

check_docker() {
  if docker info >/dev/null 2>&1; then
    return 0
  fi

  if sudo docker info >/dev/null 2>&1; then
    USE_SUDO_DOCKER="1"
    return 0
  fi

  echo "Docker daemon is not running. Trying to start Docker..."

  if command -v systemctl >/dev/null 2>&1; then
    if sudo systemctl start docker >/dev/null 2>&1; then
      if docker info >/dev/null 2>&1; then
        return 0
      fi

      if sudo docker info >/dev/null 2>&1; then
        USE_SUDO_DOCKER="1"
        return 0
      fi
    fi
  fi

  echo "Could not connect to Docker."
  echo "Please start Docker manually (or run: sudo systemctl start docker), then run this script again."
  exit 1
}

build_image() {
  echo "Building Docker image: ${IMAGE_NAME}"
  docker_cmd build -t "${IMAGE_NAME}" "${SCRIPT_DIR}"
}

run_container() {
  if docker_cmd ps -a --format '{{.Names}}' | grep -Fxq "${CONTAINER_NAME}"; then
    echo "Removing existing container: ${CONTAINER_NAME}"
    docker_cmd rm -f "${CONTAINER_NAME}" >/dev/null
  fi

  local extra_args=()
  if [[ "${MODE}" == "dev" ]]; then
    echo "Dev mode: serving files live from ${SCRIPT_DIR}"
    extra_args=(-v "${SCRIPT_DIR}:/usr/share/nginx/html:ro")
  fi

  echo "Starting container: ${CONTAINER_NAME}"
  docker_cmd run -d \
    --name "${CONTAINER_NAME}" \
    -p "${HOST_PORT}:${CONTAINER_PORT}" \
    ${extra_args[@]+"${extra_args[@]}"} \
    "${IMAGE_NAME}" >/dev/null

  echo "CoopHero is live at: http://localhost:${HOST_PORT}"
}

check_docker
build_image
run_container
