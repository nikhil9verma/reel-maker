#!/usr/bin/env node
// Pipeline self-test: offline espeak voice, no paid API calls.
import {execFileSync} from 'node:child_process';
import {ROOT} from './lib.mjs';
execFileSync('node', ['scripts/render.mjs', '_test', '--provider', 'espeak', '--skip-images'], {stdio: 'inherit', cwd: ROOT});
