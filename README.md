# santa-late-delivery-line

A tiny deterministic TypeScript program that prints one late-delivery excuse from Santa — unionized reindeer, a sleigh GPS with parking trouble, and a gift wrapped twice. Before writing anything it validates the line (length, single line, printable ASCII, one sentence, topic words, beat ordering and punctuation), then writes it to `entry.txt` inside `MAKEFUN_OUTPUT_DIR`, reads the file back to verify a byte-identical round-trip, and prints the same payload to stdout.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
