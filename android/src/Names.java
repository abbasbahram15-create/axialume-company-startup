package com.axialumestudio.logostudio;
import java.util.*;
import org.json.*;
final class Names {
 static List<String> shuffle(String data){
  List<String> parts=Arrays.asList(data.split(" "));Collections.shuffle(parts);return parts;
 }
 static String blend(String a,String b){
  if(a.length()>3&&"AEIOUaeiouy".indexOf(a.charAt(a.length()-1))>=0&&"aeiou".indexOf(b.charAt(0))>=0)a=a.substring(0,a.length()-1);
  return a+b;
 }
 static JSONArray generate(String key,int field,int tone)throws JSONException{
  if(field<0||field>=Catalog.FIELDS.length)field=0;
  if(tone<0||tone>=Catalog.TONES.length)tone=0;
  List<String> keys=new ArrayList<>();
  for(String word:key.split("[^\\p{L}\\p{M}\\p{N}]+")){
   if(word.isEmpty())continue;
   String w=word.substring(0,word.offsetByCodePoints(0,Math.min(20,word.codePointCount(0,word.length()))));
   keys.add(Character.toUpperCase(w.charAt(0))+w.substring(1));
  }
  List<String> roots=shuffle(Catalog.FIELDS[field][2]),mods=shuffle(Catalog.MODS[tone]),ends=shuffle(Catalog.TAILS[tone]);
  ArrayList<Integer> marks=new ArrayList<>(),colors=new ArrayList<>();
  for(int n=0;n<12;n++){marks.add(n);if(n<8)colors.add(n);}
  Collections.shuffle(marks);Collections.shuffle(colors);
  Set<String> seen=new HashSet<>();
  JSONArray out=new JSONArray();
  Random rng=new Random();
  for(int i=0;out.length()<12&&i<500;i++){
   int j=out.length();
   String a=keys.isEmpty()?roots.get(i%roots.size()):keys.get(i%keys.size());
   List<String> other=!keys.isEmpty()&&i%2==1?roots:mods;
   String b=other.get(i<12?i%other.size():rng.nextInt(other.size()));
   if(a.equalsIgnoreCase(b))continue;
   String name;
   switch((j+tone*2)%6){
    case 0:case 4:name=blend(a,ends.get(i%ends.size()));break;
    case 1:name=a+" "+b;break;
    case 2:name=a+" & "+b;break;
    case 3:name=b+" "+a;break;
    default:name=a+b;
   }
   String token=name.toLowerCase(Locale.ROOT).replaceAll("[& ]","");
   if(token.equals("axialume")||token.equals("axialumestudio")||!seen.add(token))continue;
   out.put(new JSONObject().put("Name",name).put("Why","").put("Mark",marks.get(j)).put("Palette",colors.get(j%8)));
  }
  return out;
 }
}
