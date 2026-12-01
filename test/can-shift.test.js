import {test} from "node:test"
import assert from "node:assert"
import {spawnSync} from "node:child_process"
import {fileURLToPath} from "node:url"

// The parse runs in its own process, because it never ends without the fix.
function parse(input) {
  let run = spawnSync(process.execPath, [fileURLToPath(new URL("./fixtures/parse.js", import.meta.url)), input],
                      {timeout: 10000, encoding: "utf8"})
  assert.equal(run.signal, null, "the parse did not end")
  assert.equal(run.status, 0, run.stderr)
  return run.stdout.trim()
}

test("canShift ends when an empty rule follows a longer reduction", () => {
  assert.equal(parse("if f X"), "Program(Sentence(If(Call(Word))))")
})

test("canShift still works when there is nothing to simulate", () => {
  assert.equal(parse("if f X x"), "Program(Sentence(If(Call(Word))))")
})
