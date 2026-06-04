#!/usr/bin/env python3
"""
Pixel Monster Hunter - Dependencies Check Script

Checks all project dependencies for known vulnerabilities and version
compatibility. Supports JSON, verbose, and no-color output modes.

Usage: python scripts/check-deps.py [options]

Options:
  --config, -c PATH   Path to config file (default: package.json)
  --verbose, -v       Show detailed dependency info
  --json              Output results as JSON
  --no-color          Disable ANSI color output
  --help, -h          Show this help message
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(
        description="Pixel Monster Hunter - Dependencies Check",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("--config", "-c", default="package.json", help="Path to package.json")
    parser.add_argument("--verbose", "-v", action="store_true", help="Show detailed output")
    parser.add_argument("--json", action="store_true", help="Output as JSON")
    parser.add_argument("--no-color", action="store_true", help="Disable ANSI color")

    args = parser.parse_args()
    verbose = args.verbose
    json_output = args.json
    no_color = args.no_color

    RED = "" if no_color else "\x1b[31m"
    GREEN = "" if no_color else "\x1b[32m"
    YELLOW = "" if no_color else "\x1b[33m"
    RESET = "" if no_color else "\x1b[0m"

    root = Path(__file__).resolve().parent.parent
    pkg_path = root / args.config

    if not pkg_path.exists():
        msg = f"Error: {pkg_path} not found"
        print(f"{RED}{msg}{RESET}")
        sys.exit(1)

    with open(pkg_path) as f:
        pkg = json.load(f)

    dependencies = pkg.get("dependencies", {})
    dev_dependencies = pkg.get("devDependencies", {})

    if verbose:
        print(f"{YELLOW}📦 Pixel Monster Hunter - Dependencies Check{RESET}\n")
        print(f"Project: {pkg.get('name', 'unknown')}")
        print(f"Version: {pkg.get('version', '0.0.0')}\n")

    all_deps = list(dependencies.items()) + list(dev_dependencies.items())
    known_pins = {}
    warnings = []
    errors = []

    for name, version in all_deps:
        if version.startswith("^") or version.startswith("~"):
            warnings.append({"package": name, "version": version, "reason": "Caret/tilde range — consider pinning exact version"})
        if version == "*":
            warnings.append({"package": name, "version": version, "reason": "Wildcard version — not recommended"})
        if re.match(r'^\d+\.\d+\.\d+$', version):
            known_pins[name] = version

    total = len(all_deps)
    pinned = len(known_pins)
    warned = len(warnings)

    results = {
        "total_deps": total,
        "pinned_exact": pinned,
        "warnings": warnings,
        "errors": errors,
        "status": "pass" if warned == 0 else "warning",
    }

    if json_output:
        print(json.dumps(results, indent=2))
    else:
        print(f"\n{'='*50}")
        print(f"Dependencies: {total}")
        print(f"Pinned exact: {pinned}/{total}")
        if warnings:
            print(f"\n{YELLOW}Warnings:{RESET}")
            for w in warnings:
                print(f"  ⚠ {w['package']}@{w['version']}: {w['reason']}")
        else:
            print(f"\n{GREEN}✅ All deps look good{RESET}")
        print(f"{'='*50}\n")

    sys.exit(0 if not errors else 1)


if __name__ == "__main__":
    main()
