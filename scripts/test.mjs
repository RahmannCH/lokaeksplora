import { spawnSync } from 'node:child_process'
const run = (command, args) => {
  const p = spawnSync(command, args, { stdio: 'inherit' })
  if (p.error) throw p.error
  if (p.status !== 0) process.exit(p.status || 1)
}
run(process.execPath, ['scripts/validate-data.mjs'])
run(process.execPath, ['--test', 'tests/logic.test.mjs', 'tests/backend.test.mjs', 'tests/portal.test.mjs'])
run(process.execPath, ['scripts/build.mjs'])
run(process.env.PYTHON || 'python', ['tests/e2e.spec.py'])
run(process.env.PYTHON || 'python', ['tests/journeys.py'])
run(process.env.PYTHON || 'python', ['tests/portal.py'])
run(process.env.PYTHON || 'python', ['tests/focus.py'])
run(process.env.PYTHON || 'python', ['tests/midnight.py'])
run(process.env.PYTHON || 'python', ['tests/admin.py'])
run(process.execPath, ['scripts/check-public.mjs'])
