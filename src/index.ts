#!/usr/bin/env node
/**
 * @file Index entry point for @ostro/installer CLI binary.
 * @module @ostro/installer
 */
import ConsoleApplication from '@ostro/console';
import { program } from 'commander';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import NewCommand from './newCommand';
import AssistantCommand from './assistantCommand';
/**
 * Read the installed @ostro/installer version dynamically from package.json.
 *
 * The file sits one directory above both the TypeScript source (src/) and the
 * compiled output (build/), so the same relative path works in development
 * and in the published build. The version is never hardcoded here.
 *
 * @returns The version from package.json, or 'unknown' if it cannot be read.
 */
function getInstallerVersion(): string {
  try {
    const packageJson = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as { version?: unknown };
    return typeof packageJson.version === 'string' && packageJson.version.length > 0 ? packageJson.version : 'unknown';
  } catch {
    return 'unknown';
  }
}
/**
 * Initialize the Ostro Console Application instance.
 */
const $app: ConsoleApplication = new ConsoleApplication();
/**
 * Register available CLI commands.
 */
$app.add(new NewCommand());
const assistantCmd = new AssistantCommand();
$app.add(assistantCmd);
// Allow arbitrary subcommands and options forwarded to local project assistant
const cmd = program.commands.find((c: any): boolean => c.name() === 'assistant');
if (cmd) {
  cmd.allowUnknownOption();
}
// Register -v / --version on the top-level program, reading the version
// dynamically from package.json (never hardcoded).
const installerVersion = getInstallerVersion();
program.version(installerVersion, '-v, --version');
/**
 * Parse CLI arguments and execute the matching command.
 * Exits with status code 0 on success, or status code 1 on error.
 */
const args = process.argv.slice(2);
// Handle the top-level version flag here, before dispatching to a command,
// so `ostro -v`, `ostro --version`, `craft -v` and `craft --version` print
// the version and exit cleanly without interfering with options forwarded
// to subcommands such as `ostro assistant ...`.
if (args[0] === '-v' || args[0] === '--version') {
  console.log(installerVersion);
  process.exit(0);
} else {
  $app.run(args)
    .then((): void => {
      process.exit(0);
    })
    .catch((err: unknown): void => {
      console.error(err);
      process.exit(1);
    });
}
export default $app;
