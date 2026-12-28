# Publishing SDK v1 plugins

The official store deploys `site/` to GitHub Pages. That folder contains only
the schema 2 index, its detached signature, and the `.nolia` files it lists.
Sign locally with the official registry key; never put the private key in
the repository. The app pins the public key in `registry.config.json`.

1. In the Nolia source repository, follow `protocol/PLUGINS.md` to build the
   official SDK examples. Bump the version of any package whose bytes change.
2. Run `registry-cli.ts build-packages` using this repository's
   `registry.config.json` and `revoked.json`, and pass
   `--published https://xavieroyj.github.io/nolia-plugins/registry.json` so the
   builder checks versions against the current catalog.
3. Sign and verify `registry.json` as documented in `protocol/PLUGINS.md`.
   Replace the contents of `site/` with the new catalog and packages, removing
   any files the new index no longer lists.
4. Run `node tools/verify-catalog.mjs` here and open a pull request. CI checks
   the signature, package sizes and digests. A push to `main` deploys to Pages;
   running **Publish registry** by hand only produces a verified artifact.
5. Verify the live index and signature with the app's pinned public key and
   refresh the store in the companion app.
