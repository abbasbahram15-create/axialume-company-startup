# Axialume Company Startup 2.0.0

Private native packages for the four-tool web editor. The original application data folder, Android package ID and release certificate remain unchanged for compatibility. The editor is bundled locally. Domain checks use Verisign over HTTPS. Registrar links open externally.

## Build

Use Python 3.12 and run from this directory. Run `py -3.12 package_startup.py <site-dist-path>` with the current published site source directory containing logo-studio.html, startup.js, startup.css and the bundled QR libraries. This generates studio.gz for both targets. The v1 pack.py and ui directory are historical and must not be used for v2.

Windows x64 requires Go 1.27.5, go-winres and Microsoft Edge WebView2. In PowerShell run

    go-winres make --arch amd64
    $env:STUDIO_INTEGRATION = "yes"
    go vet ./...
    go test -count=1 ./...
    go build -trimpath -ldflags="-H windowsgui -s -w" -o ../../outputs/Axialume-Company-Startup.exe .

Android requires JDK 17 on PATH, STUDIO_PLATFORM pointing to the Android 36 platform directory and STUDIO_BUILD_TOOLS pointing to build-tools 36. Increment versionCode for each update. Run py -3.12 android/build.py then the existing private ../build-brand/sign.ps1 with the original signing material. Verify the APK certificate matches the previous version. Never publish keys, passwords, private files or source.

## Distribution

Publish both verified binaries with the public site under downloads/ using their stable Axialume-Company-Startup filenames. Update company-startup.json and the version and file sizes on the homepage together. Check the downloaded hashes after deployment. This is a manual release process.
