package main

import (
	wv "github.com/jchv/go-webview2"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
	"unsafe"
)

func TestDialogLayout(t *testing.T) {
	if runtime.GOARCH == "amd64" && unsafe.Sizeof(fileDialog{}) != 152 {
		t.Fatal(unsafe.Sizeof(fileDialog{}))
	}
	if safeBase("C:/?test") != "Axialume-Ctest" {
		t.Fatal("filename")
	}
	if _, err := saveLogo(0, "sample", "exe", "YWJj"); err == nil {
		t.Fatal("unexpected file type")
	}
}
func TestWebView(t *testing.T) {
	if os.Getenv("STUDIO_INTEGRATION") != "yes" {
		t.Skip("Requires desktop with WebView2")
	}
	dir := os.Getenv("STUDIO_UI_TEST_DIR")
	if dir == "" {
		cmd := exec.Command(os.Args[0], "-test.run=^TestWebView$", "-test.v")
		cmd.Env = append(os.Environ(), "STUDIO_UI_TEST_DIR="+t.TempDir())
		output, err := cmd.CombinedOutput()
		t.Log(string(output))
		if err != nil || !strings.Contains(string(output), "PASS ") {
			t.Fatal("WebView2 integration failed", err)
		}
		time.Sleep(1800 * time.Millisecond)
		return
	}
	runtime.LockOSThread()
	root := filepath.Join(dir, "app")
	if err := os.MkdirAll(root, 0700); err != nil {
		t.Fatal(err)
	}
	result := ""
	openStudio(root, func(w wv.WebView) string {
		user32.NewProc("ShowWindow").Call(uintptr(w.Window()), 0)
		stop := time.AfterFunc(22*time.Second, func() { w.Dispatch(w.Terminate) })
		w.Bind("testResult", func(s string) { result = s; stop.Stop(); w.Dispatch(w.Terminate) })
		return `<script>
 (async()=>{try{
 const wait=()=>new Promise(r=>setTimeout(r,80))
 for(let n=0;n<70&&!document.body.dataset.ready;n++)await wait();
 if(!document.body.dataset.ready)throw Error('boot '+document.body.dataset.error)
 const el=id=>document.getElementById(id)
 if(el('tools').querySelectorAll('button').length!==4)throw Error('tabs')
 el('keyword').value='mint';el('brief').requestSubmit();await wait()
 if(!el('ideas').children.length)throw Error('names')
 el('favorite').click();for(let j=0;j<12;j++)await wait()
 if(!JSON.parse((await studioStart()).state).saved.length)throw Error('local save')
 el('export').click();await wait();if(!el('dialog').open)throw Error('logo');el('dialog').close()
 document.querySelector('[data-tool=qr]').click()
 el('qURL').value='https://example.com';el('qURL').dispatchEvent(new Event('input',{bubbles:true}))
 for(let j=0;j<25&&el('saveArt').disabled;j++)await wait()
 if(el('saveArt').disabled)throw Error('QR '+el('scan').textContent)
 el('transfer').click()
 for(let j=0;j<25&&el('saveArt').disabled;j++)await wait()
 if(el('saveArt').disabled||document.body.dataset.tool!=='card')throw Error('card')
 let png='';window.studioExport=async(name,ext,data)=>{png=data;return true}
 el('saveArt').click();for(let j=0;j<25&&!png;j++)await wait()
 if(!png.startsWith('iVBOR')||png.length<1000)throw Error('PNG')
 testResult('PASS four tools '+png.length)
 }catch(e){testResult('ERR '+String(e))}})()
 </script>`
	})
	t.Log(result)
	if !strings.HasPrefix(result, "PASS ") {
		t.Error("WebView2 smoke test failed")
	}

}
