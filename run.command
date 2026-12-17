#!/bin/sh

fail() {
  printf '%s\n' "$1" >&2
  if [ -t 0 ]; then
    printf 'Press Return to close this window.'
    read -r unused
  fi
  exit 1
}

cd "$(dirname "$0")" || fail "Could not open the Threadcast directory."

# Finder may start Terminal without Homebrew or python.org on PATH.
PATH="/opt/homebrew/bin:/usr/local/bin:/Library/Frameworks/Python.framework/Versions/3.12/bin:$PATH"
export PATH

python=.venv/bin/python
installed_requirements=.venv/threadcast-requirements.txt
install=false

if [ ! -x "$python" ]; then
  if command -v python3.12 >/dev/null 2>&1; then
    interpreter=python3.12
  elif python3 -c 'import sys; sys.exit(sys.version_info[:2] != (3, 12))' >/dev/null 2>&1; then
    interpreter=python3
  else
    fail "Install Python 3.12 and open run.command again."
  fi
  "$interpreter" -m venv .venv || fail "Could not create the Python environment."
  install=true
fi

if [ "$install" = true ] || ! cmp -s requirements.txt "$installed_requirements"; then
  printf '%s\n' "Installing Threadcast dependencies. This step needs an internet connection."
  "$python" -m pip install --disable-pip-version-check -r requirements.txt || fail "Dependency installation failed. Check the output above."
  cp requirements.txt "$installed_requirements" || fail "Could not save the dependency installation state."
fi

printf '%s\n' "Starting Threadcast at http://127.0.0.1:8768/" "Press Ctrl+C in this window to stop the server."
"$python" -m streamlit run app.py --server.address 127.0.0.1 --server.port 8768 --server.headless false --server.showEmailPrompt false || fail "Threadcast did not start. Check the output above and the README."
