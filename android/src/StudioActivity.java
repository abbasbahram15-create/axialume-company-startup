package com.axialumestudio.logostudio;

import android.app.Activity;
import android.os.Bundle;
import android.content.*;
import android.net.Uri;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.GZIPInputStream;
import org.json.*;

public final class StudioActivity extends Activity {
 private WebView view;
 private ValueCallback<Uri[]> picker;
 private SharedPreferences prefs;
 private volatile byte[] pending;
 private static final int CREATE = 201;
 @Override protected void onCreate(Bundle state){
  super.onCreate(state);
  prefs=getSharedPreferences("workspace",MODE_PRIVATE);
  FrameLayout root=new FrameLayout(this);
  root.setBackgroundColor(0xff101119);
  root.setOnApplyWindowInsetsListener((v,i)->{
   if(android.os.Build.VERSION.SDK_INT>=30){
    android.graphics.Insets gap=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
    v.setPadding(gap.left,gap.top,gap.right,gap.bottom);
   }
   return i;
  });
  view=new WebView(this);
  root.addView(view,new FrameLayout.LayoutParams(-1,-1));
  setContentView(root);
  WebSettings settings=view.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  settings.setBlockNetworkLoads(false);
  settings.setSupportMultipleWindows(false);
  view.setBackgroundColor(0xff101119);
  view.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
    if(picker!=null)picker.onReceiveValue(null);
    picker=cb;
    Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*")
     .putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/png","image/jpeg","image/webp"});
    try{startActivityForResult(pick,202);}catch(ActivityNotFoundException e){picker=null;cb.onReceiveValue(null);}
    return true;
   }
  });
  view.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req){
    Uri u=req.getUrl();
    if("https".equals(u.getScheme())&&"rdap.verisign.com".equals(u.getHost())&&u.getPath().matches("/(com|net)/v1/domain/[a-zA-Z0-9.-]+"))return null;
    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
  });
  view.addJavascriptInterface(new Bridge(),"NativeStudio");
  try(InputStream in=new GZIPInputStream(getAssets().open("view.bin"));ByteArrayOutputStream out=new ByteArrayOutputStream()){
   byte[] buf=new byte[32768];
   for(int n;(n=in.read(buf))!=-1;)out.write(buf,0,n);
   view.loadDataWithBaseURL("https://studio.invalid/",out.toString("UTF-8"),"text/html","UTF-8",null);
  }catch(IOException e){Toast.makeText(this,"Could not load Company Startup.",Toast.LENGTH_LONG).show();finish();}
 }
 private final class Bridge{
  @JavascriptInterface public void registrar(String q){
   if(q==null||!q.matches("[a-zA-Z0-9.-]{1,100}"))return;
   runOnUiThread(()->{try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://porkbun.com/checkout/search?q="+q)));}catch(ActivityNotFoundException e){Toast.makeText(StudioActivity.this,"Browser unavailable",Toast.LENGTH_SHORT).show();}});
  }
  @JavascriptInterface public String start() throws JSONException{
   JSONArray fields=new JSONArray();
   for(String[] row:Catalog.FIELDS)fields.put(new JSONObject().put("Title",row[0]).put("Subtitle",row[1]));
   return new JSONObject().put("state",prefs.getString("state","")).put("fields",fields).put("tones",new JSONArray(Arrays.asList(Catalog.TONES))).toString();
  }
  @JavascriptInterface public String generate(String key,int field,int tone) throws JSONException{
   return Names.generate(key,field,tone).toString();
  }
  @JavascriptInterface public boolean save(String json){
   if(json==null||json.length()>2000000)return false;
   prefs.edit().putString("state",json).apply();
   return true;
  }
  @JavascriptInterface public synchronized boolean exportFile(String name,String ext,String data){
   boolean png="png".equals(ext);
   if(pending!=null||(!png&&!"svg".equals(ext))||data==null||data.length()>26000000)return false;
   try{
    byte[] bytes=Base64.decode(data,Base64.DEFAULT);
    if(bytes.length<12||!(png?bytes[0]==(byte)137&&bytes[1]=='P'&&bytes[2]=='N'&&bytes[3]=='G':new String(bytes,0,5,StandardCharsets.UTF_8).equals("<svg ")))return false;
    pending=bytes;
    String file="Axialume-"+name.replaceAll("[^\\p{L}\\p{N} _-]","").trim()+"."+ext;
    runOnUiThread(()->{
     Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(png?"image/png":"image/svg+xml").putExtra(Intent.EXTRA_TITLE,file);
     try{startActivityForResult(i,CREATE);}catch(ActivityNotFoundException e){complete(false,"No file picker found.");}
    });
    return true;
   }catch(IllegalArgumentException e){return false;}
  }
 }
 private void complete(boolean ok,String error){
  pending=null;
  if(!isDestroyed())view.evaluateJavascript("if(window.finishExport)window.finishExport("+ok+","+JSONObject.quote(error)+")",null);
 }
 @Override protected void onActivityResult(int request,int status,Intent result){
  super.onActivityResult(request,status,result);
  if(request==202){
   Uri u=status==RESULT_OK&&result!=null?result.getData():null;
   if(picker!=null)picker.onReceiveValue(u!=null&&"content".equals(u.getScheme())?new Uri[]{u}:null);
   picker=null;return;
  }
  if(request!=CREATE)return;
  Uri target=result==null?null:result.getData();
  byte[] bytes=pending;
  if(status!=RESULT_OK||target==null||bytes==null||!"content".equals(target.getScheme())){complete(false,"");return;}
  new Thread(()->{
   try(OutputStream out=getContentResolver().openOutputStream(target,"w")){
    if(out==null)throw new IOException();
    out.write(bytes);out.flush();
   }catch(Exception ex){runOnUiThread(()->complete(false,"Choose another folder and try again."));return;}
   runOnUiThread(()->complete(true,""));
  }).start();
 }
 @Override public void onBackPressed(){
  view.evaluateJavascript("(function(){const d=document.querySelector('dialog[open]');if(d){d.close();return true}if(document.body.dataset.tool!=='names'){document.getElementById('tools').firstElementChild.click();return true}return false})()",v->{if(!"true".equals(v))finish();});
 }
 @Override protected void onDestroy(){
  view.removeJavascriptInterface("NativeStudio");view.destroy();super.onDestroy();
 }
}
