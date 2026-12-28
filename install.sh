#!/bin/sh
# Installs the `spendbench` command for the current user, or updates it. No sudo.
#
#   curl -fsSL https://raw.githubusercontent.com/sonik19/spendbench/main/install.sh | sh
#
# Run from a checkout (./install.sh), it installs that copy instead of downloading one.
# Set SPENDBENCH_REF to download another branch, tag or commit.
set -eu

REPO="https://github.com/sonik19/spendbench"
SHARE_DIR="$HOME/.local/share"
APP_DIR="$SHARE_DIR/spendbench"
BIN_DIR="$HOME/.local/bin"
LINK="$BIN_DIR/spendbench"
TARGET="$APP_DIR/dist/cli.js"
DATA_DIR="$HOME/.spendbench"
# SpendBench was called AI Arena, with the command `arena`.
OLD_APP_DIR="$SHARE_DIR/ai-arena"
OLD_LINK="$BIN_DIR/arena"
OLD_DATA_DIR="$HOME/.arena"
# Only what the CLI needs. In particular, never a checkout's .env, which can hold the Supabase secret key.
FILES="package.json package-lock.json tsconfig.json tsconfig.build.json LICENSE THIRD_PARTY_NOTICES.md src ui grader-image"

fail() {
  echo "error: $*" >&2
  exit 1
}

check_requirements() {
  case "$(uname -s)" in
    Darwin | Linux) ;;
    *) fail "SpendBench runs on macOS, Linux or WSL2." ;;
  esac
  command -v node >/dev/null 2>&1 || fail "Node.js 22.18 or later is required. Get it from https://nodejs.org"
  command -v npm >/dev/null 2>&1 || fail "npm is required. It normally comes with Node.js."
  node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 18) ? 0 : 1)' ||
    fail "Node.js 22.18 or later is required, but this is $(node --version). Update it from https://nodejs.org"
  # Never replace someone else's `spendbench` command.
  if [ -e "$LINK" ] || [ -L "$LINK" ]; then
    [ "$(readlink "$LINK" || true)" = "$TARGET" ] || fail "$LINK already exists and is not from this installer. Move it away, then try again."
  fi
}

# Prints the checkout this script is in, or nothing when it is piped into a shell.
checkout() {
  [ "$(basename -- "$0")" = "install.sh" ] && [ -f "$0" ] || return 0
  dir=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
  if [ -f "$dir/src/cli.ts" ]; then echo "$dir"; fi
}

# Replaces an install from before the rename, and keeps its login and runs.
replace_old_install() {
  if [ "$(readlink "$OLD_LINK" || true)" = "$OLD_APP_DIR/dist/cli.js" ]; then
    rm -rf "$OLD_LINK" "$OLD_APP_DIR"
    echo "Removed the old \`arena\` command. Use \`spendbench\` instead."
  fi
  if [ -d "$OLD_DATA_DIR" ] && [ ! -e "$DATA_DIR" ]; then
    mv "$OLD_DATA_DIR" "$DATA_DIR"
    echo "Moved your login and runs from $OLD_DATA_DIR to $DATA_DIR"
  fi
}

# A function called on the last line, so that a partly downloaded script does nothing.
main() {
  check_requirements

  # Build next to the final location, so that a failure leaves an existing install untouched.
  mkdir -p "$SHARE_DIR" "$BIN_DIR"
  work=$(mktemp -d "$SHARE_DIR/.spendbench.XXXXXX")
  trap 'rm -rf "$work"' EXIT
  trap 'exit 1' HUP INT TERM

  source=$(checkout)
  if [ -z "$source" ]; then
    command -v curl >/dev/null 2>&1 || fail "curl is required."
    ref=${SPENDBENCH_REF:-main}
    echo "Downloading SpendBench ($ref)..."
    source="$work/source"
    mkdir "$source"
    curl -fsSL "$REPO/archive/$ref.tar.gz" -o "$work/source.tar.gz" || fail "Could not download $REPO at \"$ref\"."
    tar -xzf "$work/source.tar.gz" -C "$source" --strip-components 1
  else
    echo "Installing from $source..."
  fi

  app="$work/app"
  mkdir "$app"
  for file in $FILES; do cp -R "$source/$file" "$app/"; done

  echo "Building..."
  (
    # Chained, because `set -e` does not apply on the left of `||`.
    cd "$app" &&
      npm ci --include=dev --ignore-scripts --no-audit --no-fund --loglevel=error &&
      npm run --silent build &&
      npm prune --omit=dev --ignore-scripts --no-audit --no-fund --loglevel=error
  ) >"$work/build.log" 2>&1 </dev/null || {
    cat "$work/build.log" >&2
    fail "The build failed. Nothing was installed or changed."
  }
  chmod +x "$app/dist/cli.js"
  version=$(node "$app/dist/cli.js" --version) || fail "The built command does not start. Nothing was installed or changed."

  rm -rf "$APP_DIR"
  mv "$app" "$APP_DIR"
  ln -sf "$TARGET" "$LINK"

  echo "Installed spendbench $version at $LINK"
  replace_old_install
  case ":$PATH:" in
    *":$BIN_DIR:"*)
      found=$(command -v spendbench || true)
      [ "$found" = "$LINK" ] || echo "Note: \`spendbench\` currently runs $found, which comes first on your PATH."
      ;;
    *)
      echo
      echo "$BIN_DIR is not on your PATH. Add this line to your shell's startup file (such as ~/.zshrc or ~/.bashrc), then open a new terminal:"
      echo "  export PATH=\"\$HOME/.local/bin:\$PATH\""
      ;;
  esac
  echo
  echo "Next: run \`spendbench login\` to sign in, then \`spendbench doctor\` to check Docker and your agent tools."
}

main "$@"
