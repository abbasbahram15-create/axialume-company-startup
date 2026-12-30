# Browser edition

Run the build from the private source repository with Python, fontTools, brotli and esbuild 0.25.12 on PATH.

```text
python web/build.py path/to/axialume/dist
node --test web/tests/purchases.test.mjs
```

Only the compiled logo-studio.html is deployed with the public portfolio. Its interface and offline generation logic run in the visitor's browser and can be inspected. No signing keys, payment secrets or customer records are included. Bundled fonts retain their licenses in the About panel.

The domain button checks Verisign RDAP only on request for .com and .net. A missing record is provisional. Errors and timeouts have a distinct unresolved status. The user confirms any purchase at the registrar.

## Future payments

Exports and app downloads are currently free and non-exclusive. No reservation is recorded. The private purchases module implements and tests the database uniqueness constraint for later use. It is deliberately disconnected from the public build. Bind a durable database and validate signed payment events on the server before enabling issuance. Resolve the actual visible symbol geometry, ordered visible colors including lettering, display name and tagline from trusted catalog data. Ignore CSS, typeface, spacing, platform and layout. A second verified order for the same combination must be rejected. Add a transactional time-limited hold before charging and void or refund any payment collision. Protect the final download endpoint and update all app channels before promising exclusive delivery. Already exported free artwork cannot be recalled.

