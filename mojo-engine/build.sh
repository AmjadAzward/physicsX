#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p build
"${MOJO:-../.mojo/bin/mojo}" build --emit shared-lib src/kernels.mojo -o build/libphysicsx.so
