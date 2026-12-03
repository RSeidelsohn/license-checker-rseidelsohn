# Migration Guide: 5.0.1 → 6.0.0

Version `6.0.0` is the final release of `license-checker-rseidelsohn`. Development continues in
[@lizenz/checker](https://www.npmjs.com/package/@lizenz/checker).

**Most CLI users do not need to change anything.** Only code that imports the package, or reaches into its files, is
affected.

## 1. CLI users

- The command `license-checker-rseidelsohn` and all its flags work as before.
- Output formats other than JSON (CSV, Markdown, summary, plain-vertical, tree) work again.
- `--version` now prints the real version from `package.json`.
- `--excludePackagesStartingWith` takes a **semicolon**-separated list (e.g. `"webpack;@types;@babel"`). The old help
  text said "comma". Check your scripts.
- New: `--color` and `--help` / `-h` and `--version` / `-v` are now documented.
- Policy and clarification failures still exit with a non-zero code.

Do you call the CLI by file path? The file moved:

| 5.0.1                                | 6.0.0                  |
|--------------------------------------|------------------------|
| `bin/license-checker-rseidelsohn.js` | `lib/cli.js`           |

Use the installed `license-checker-rseidelsohn` executable (`npx license-checker-rseidelsohn`) instead. It still works.

## 2. Programmatic users

### 2.1 New entry point: `runLicenseCheck`

`init(options, callback)` still exists but is **deprecated**. Use the promise-based `runLicenseCheck`.

Before (5.0.1):

```js
import { init } from 'license-checker-rseidelsohn';

init({ start: '/path/to/project' }, (err, packages) => {
	if (err) {
		// handle error
	} else {
		// use packages
	}
});
```

After (6.0.0):

```js
import { runLicenseCheck } from 'license-checker-rseidelsohn';

try {
	const packages = await runLicenseCheck({ start: '/path/to/project' });
	// use packages
} catch (err) {
	// handle error
}
```

### 2.2 Fewer exports

Only these two exports remain: `init` and `runLicenseCheck`.

These exports are **gone**:
`asCSV`, `asFiles`, `asMarkDown`, `asPlainVertical`, `asSummary`, `asTree`, `filterAttributes`, `parseJson`, `print`,
`recursivelyCollectAllDependencies`, `writeOutput`.

If you used them, format the result of `runLicenseCheck` yourself, or set options like `csv`, `json` and `out`.

### 2.3 Errors no longer stop your process

In 5.0.1, a license-policy or clarification failure (`failOn`, `onlyAllow`, `clarificationsMatchAll`, ...) could end the
host process.

In 6.0.0:

- `runLicenseCheck` rejects its promise.
- `init` passes the error to its callback.
- The CLI still exits with a non-zero code.

If you relied on the process exiting, handle the error yourself.

### 2.4 TypeScript types

The hand-written `lib/index.d.ts` is gone. Types are now generated and shipped as `dist/lib/index.d.ts` (`"types"` in
`package.json` points there). They match the real behavior.

Do you import `lib/index.d.ts` by path? Change it to the package name.

## 3. Deep imports

Internal files were moved and split up. Do not import them. These files no longer exist:

`lib/args.js`, `lib/indexHelpers.js`, `lib/readInstalledPackagesWithArborist.js`, `lib/usageMessage.js`,
`lib/index.d.ts`, `bin/license-checker-rseidelsohn.js`.

Only the package root is public.

## 4. Requirements and dependencies

- Node.js `>=24` (same as 5.x).
- The package is still ESM (`"type": "module"`).
- Updated dependencies: `chalk` 5, `nopt` 10, `@npmcli/arborist` 9.8, `@npmcli/package-json` 8, `spdx-correct` 4,
  `spdx-expression-parse` 5. `mkdirp` was removed.

## 5. Checklist

- [ ] Replace `init(...)` with `await runLicenseCheck(...)`.
- [ ] Remove imports of `asCSV`, `asTree`, `print`, and other removed exports.
- [ ] Remove paths to `bin/license-checker-rseidelsohn.js` and other internal files.
- [ ] Check `--excludePackagesStartingWith` lists use `;`.
- [ ] Plan the move to [@lizenz/checker](https://www.npmjs.com/package/@lizenz/checker) (`1.0.0` is the continuation).
