import {ExternalTokenizer, LRParser} from "../../dist/index.js"
import {buildParserFile} from "@lezer/generator"

const {parser, terms} = buildParserFile(`
@precedence { inner @right }
@top Program { Sentence* }
Sentence { statement+ stop }
statement { If }
If { "if" Call body (!inner "else" body)? }
body { (!inner statement)* }
Call { "f" Word "x"? }
@external tokens stopToken from "./tokens" { stop }
@skip { " " }
@tokens { Word { $[A-Z]+ } }
`, {moduleStyle: "cjs"})

const stop = +/\bstop: (\d+)/.exec(terms)[1]
const stopToken = new ExternalTokenizer((input, stack) => {
  if (input.next < 0 && stack.canShift(stop)) input.acceptToken(stop)
}, {contextual: true})

const exports = {}
new Function("require", "exports", parser)(
  (name) => name == "./tokens" ? {stopToken} : {LRParser, ExternalTokenizer}, exports)
console.log(String(exports.parser.parse(process.argv[2])))
