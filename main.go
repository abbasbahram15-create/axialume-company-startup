package main

import (
	"bytes"
	"compress/gzip"
	_ "embed"
	"encoding/base64"
	"encoding/json"
	"errors"
	wv "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"unicode"
	"unsafe"
)

//go:embed studio.gz
var bundle []byte

const appName = "Axialume Company Startup"

func page() string {
	reader, e := gzip.NewReader(bytes.NewReader(bundle))
	if e != nil {
		panic(e)
	}
	defer reader.Close()
	b, e := io.ReadAll(reader)
	if e != nil {
		panic(e)
	}
	return string(b)
}

var user32 = windows.NewLazySystemDLL("user32.dll")
var choose = windows.NewLazySystemDLL("comdlg32.dll")

func screen(index uintptr, limit int) uint {
	v, _, _ := user32.NewProc("GetSystemMetrics").Call(index)
	return uint(min(int(v)*93/100, limit))
}
func ptr(s string) *uint16 { p, _ := windows.UTF16PtrFromString(s); return p }

type fileDialog struct {
	Size                           uint32
	Owner, Instance                uintptr
	Filter, Custom                 *uint16
	CustomSize, Index              uint32
	File                           *uint16
	Cap                            uint32
	Short                          *uint16
	ShortCap                       uint32
	Initial, Title                 *uint16
	Flags                          uint32
	Offset, Ext                    uint16
	Default                        *uint16
	Data, Hook, Template, Reserved uintptr
	ReservedNum, FlagsEx           uint32
}

func safeBase(s string) string {
	var b strings.Builder
	for _, c := range s {
		if unicode.IsLetter(c) || unicode.IsNumber(c) || strings.ContainsRune(" -_", c) {
			b.WriteRune(c)
		}
		if b.Len() >= 90 {
			break
		}
	}
	return "Axialume-" + strings.TrimSpace(b.String())
}
func pickFile(hwnd uintptr, name, ext string) (string, error) {
	buf := make([]uint16, 32768)
	copy(buf, windows.StringToUTF16(safeBase(name)+"."+ext))
	filter := windows.StringToUTF16(strings.ToUpper(ext) + " image (*." + ext + ")|*." + ext + "|")
	for i, v := range filter {
		if v == '|' {
			filter[i] = 0
		}
	}
	d := fileDialog{Owner: hwnd, Filter: &filter[0], Index: 1, File: &buf[0], Cap: uint32(len(buf)), Title: ptr("Save design"), Default: ptr(ext), Flags: 0x2 | 0x8 | 0x800 | 0x80000}
	d.Size = uint32(unsafe.Sizeof(d))
	ok, _, _ := choose.NewProc("GetSaveFileNameW").Call(uintptr(unsafe.Pointer(&d)))
	runtime.KeepAlive(d)
	if ok == 0 {
		code, _, _ := choose.NewProc("CommDlgExtendedError").Call()
		if code != 0 {
			return "", errors.New("Windows could not open Save As")
		}
		return "", nil
	}
	path := windows.UTF16ToString(buf)
	if !strings.EqualFold(filepath.Ext(path), "."+ext) {
		return "", errors.New("Keep the ." + ext + " file extension")
	}
	return path, nil
}
func writeFile(path string, b []byte) error {
	f, e := os.CreateTemp(filepath.Dir(path), ".axialume-*")
	if e != nil {
		return e
	}
	defer os.Remove(f.Name())
	_, e = f.Write(b)
	closeErr := f.Close()
	if e != nil {
		return e
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(f.Name(), path)
}
func saveLogo(hwnd uintptr, name, ext, data string) (bool, error) {
	if len(data) > 26000000 {
		return false, errors.New("File too large")
	}
	b, err := base64.StdEncoding.DecodeString(data)
	if err != nil || !((ext == "png" && bytes.HasPrefix(b, []byte("\x89PNG\r\n\x1a\n"))) || (ext == "svg" && bytes.HasPrefix(b, []byte("<svg ")))) {
		return false, errors.New("Invalid export")
	}
	dest, e := pickFile(hwnd, name, ext)
	if e != nil || dest == "" {
		return false, e
	}
	if writeFile(dest, b) != nil {
		return false, errors.New("Could not save the logo. Try another folder.")
	}
	return true, nil
}
func openStudio(root string, test func(wv.WebView) string) {
	w := wv.NewWithOptions(wv.WebViewOptions{DataPath: filepath.Join(root, "WebView"), AutoFocus: true, WindowOptions: wv.WindowOptions{Title: appName, Width: screen(0, 1380), Height: screen(1, 900), Center: true, IconId: 1}})
	if w == nil {
		user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(ptr("Install Microsoft Edge WebView2 Runtime to use Company Startup."))), uintptr(unsafe.Pointer(ptr(appName))), 16)
		return
	}
	defer w.Destroy()
	w.SetSize(480, 480, wv.HintMin)
	file := filepath.Join(root, "studio.json")
	w.Bind("studioStart", func() map[string]any {
		b, _ := os.ReadFile(file)
		if len(b) > 2000000 || !json.Valid(b) {
			b = nil
		}
		return map[string]any{"fields": fields, "tones": tones, "state": string(b)}
	})
	w.Bind("studioNames", generate)
	w.Bind("studioSave", func(raw string) bool {
		return len(raw) < 2000000 && json.Valid([]byte(raw)) && writeFile(file, []byte(raw)) == nil
	})
	// Show the native modal dialog outside the WebView2 message callback.
	busy := false
	w.Bind("studioExport", func(name, ext, data string) bool {
		if busy {
			return false
		}
		busy = true
		w.Dispatch(func() {
			ok, err := saveLogo(uintptr(w.Window()), name, ext, data)
			busy = false
			msg := ""
			if err != nil {
				msg = err.Error()
			}
			result, _ := json.Marshal([]any{ok, msg})
			w.Eval("window.finishExport(..." + string(result) + ")")
		})
		return true
	})
	html := page()
	if test != nil {
		html = strings.Replace(html, "</body>", test(w)+"</body>", 1)
	}
	w.Bind("registrar", func(q string) bool {
		if !regexp.MustCompile("^[a-zA-Z0-9.-]{1,100}$").MatchString(q) {
			return false
		}
		return windows.ShellExecute(0, ptr("open"), ptr("https://porkbun.com/checkout/search?q="+q), nil, nil, 1) == nil
	})
	// Pass the offline document via the bridge to avoid NavigateToString's 2 MiB limit.
	w.Bind("localBundle", func() string { return html })
	w.SetHtml("<!doctype html><meta charset=utf-8><body style='background:#101119;color:white'>Opening Company Startup…<script>localBundle().then(s=>{document.open();document.write(s);document.close()})</script></body>")
	w.Run()
}
func main() {
	runtime.LockOSThread()
	root, e := os.UserCacheDir()
	if e != nil {
		return
	}
	root = filepath.Join(root, "Axialume", "Logo Studio")
	if os.MkdirAll(root, 0700) != nil {
		return
	}
	openStudio(root, nil)
}
