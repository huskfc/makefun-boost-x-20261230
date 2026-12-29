# Boost X entry

Entry for make.fun bounty `boost-x-daily-20261229-2000`.

`POSTS.json` lists the quote posts made on X as @huskawesome, each one
answering a different @makefunai pool post, with a like on each pool post.

Run with Node 22:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

The program checks the list (1 to 4 https status URLs, one handle, no
duplicate ids) and writes the same list to the output directory. It uses
only the Node standard library and no network.
