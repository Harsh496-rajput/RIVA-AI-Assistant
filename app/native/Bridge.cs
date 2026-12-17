// RIVA Windows adapter. One request per process. Only defined actions are accepted.
// No shell evaluation, process termination, keyboard hooks or arbitrary key injection.
using System;
using System.Text;
using System.Linq;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Automation;
using System.Text.RegularExpressions;

[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class DeviceEnumerator {}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("A95664D2-9614-4F35-A746-DE8DB63617E6")]
interface IMMDeviceEnumerator {
 void EnumAudioEndpoints(int flow, uint mask, out IntPtr devices);
 void GetDefaultAudioEndpoint(int flow,int role,out IMMDevice device);
}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("D666063F-1587-4E43-81F1-B948E807363F")]
interface IMMDevice {
 void Activate(ref Guid id, uint clsctx, IntPtr data, [MarshalAs(UnmanagedType.IUnknown)] out object volume);
}
[ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("5CDF2C82-841E-4546-9722-0CF74078229A")]
interface Endpoint {
 void RegisterControlChangeNotify(IntPtr n);
 void UnregisterControlChangeNotify(IntPtr n);
 void GetChannelCount(out uint count);
 void SetMasterVolumeLevel(float db,IntPtr context);
 void SetMasterVolumeLevelScalar(float value,IntPtr context);
 void GetMasterVolumeLevel(out float db);
 void GetMasterVolumeLevelScalar(out float value);
 void SetChannelVolumeLevel(uint index,float db,IntPtr context);
 void SetChannelVolumeLevelScalar(uint index,float value,IntPtr context);
 void GetChannelVolumeLevel(uint index,out float db);
 void GetChannelVolumeLevelScalar(uint index,out float value);
 void SetMute([MarshalAs(UnmanagedType.Bool)]bool mute,IntPtr context);
 void GetMute([MarshalAs(UnmanagedType.Bool)]out bool mute);
}
public class Bridge {
 public sealed class Request {
  public string action {get;set;} public string mode {get;set;} public int amount {get;set;}
  public long handle {get;set;} public int pid {get;set;} public string query {get;set;}
 }
 public class Target {
  public long handle; public int pid; public string process; public string title; public string kind;
 }
 static readonly JavaScriptSerializer json=new JavaScriptSerializer();
 delegate bool EnumProc(IntPtr hwnd, IntPtr param);
 [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc cb,IntPtr p);
 [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
 [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
 [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr h,int code);
 [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out int pid);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h,StringBuilder s,int len);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,StringBuilder s,int len);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern bool PostMessage(IntPtr h,uint message,IntPtr w,IntPtr l);
 [DllImport("user32.dll")] static extern void keybd_event(byte key,byte scan,uint flags,UIntPtr extra);
 static void Key(byte key,bool up){ keybd_event(key,0,up?2u:0u,UIntPtr.Zero); }
 static void Tap(byte key){Key(key,false);Key(key,true);}
 static object Volume(Request r){
  IMMDevice device;
  ((IMMDeviceEnumerator)new DeviceEnumerator()).GetDefaultAudioEndpoint(0,1,out device);
  var iid=typeof(Endpoint).GUID;object instance;
  device.Activate(ref iid,23,IntPtr.Zero,out instance);
  var ep=(Endpoint)instance;
  float level; bool mute;
  ep.GetMasterVolumeLevelScalar(out level);
  var n=(int)Math.Round(level*100);
  if(r.mode=="mute"||r.mode=="unmute")ep.SetMute(r.mode=="mute",IntPtr.Zero);
  else if(r.mode=="set"||r.mode=="up"||r.mode=="down"){
   if(r.amount<0||r.amount>100)throw new ArgumentException("Volume must be 0 to 100.");
   int dest=r.mode=="set"?r.amount:n+(r.mode=="up"?1:-1)*r.amount;
   dest=Math.Max(0,Math.Min(100,dest));
   ep.SetMasterVolumeLevelScalar(dest/100f,IntPtr.Zero);
  }else if(r.mode!="read")throw new ArgumentException("Unknown volume command.");
  ep.GetMasterVolumeLevelScalar(out level);ep.GetMute(out mute);
  return new {percent=(int)Math.Round(level*100),muted=mute};
 }
 static Target Inspect(IntPtr h){
  if(!IsWindowVisible(h))return null;
  int pid;GetWindowThreadProcessId(h,out pid);
  var text=new StringBuilder(512);var cls=new StringBuilder(160);
  if(GetWindowText(h,text,512)==0)return null;
  GetClassName(h,cls,160);
  if(cls.ToString()=="Progman"||cls.ToString()=="WorkerW"||cls.ToString()=="Shell_TrayWnd")return null;
  try{
   using(var p=Process.GetProcessById(pid)){
    string name=p.ProcessName.ToLowerInvariant();
    if(new[]{"riva","electron","dwm","shellexperiencehost","searchhost","startmenuexperiencehost","lockapp","winlogon"}.Contains(name))return null;
    if(name=="explorer"&&cls.ToString()!="CabinetWClass")return null;
    return new Target{handle=h.ToInt64(),pid=pid,title=text.ToString(),process=name,kind=cls.ToString()};
   }
  }catch{return null;}
 }
 static List<Target> Windows(){
  var list=new List<Target>();
  EnumWindows(delegate(IntPtr h,IntPtr p){var item=Inspect(h);if(item!=null)list.Add(item);return true;},IntPtr.Zero);
  return list;
 }
 static IntPtr Check(Request r){
  IntPtr h=new IntPtr(r.handle);
  var item=Inspect(h);
  if(item==null||item.pid!=r.pid)throw new Exception("The window changed. Please try again.");
  return h;
 }
 static object Window(Request r){
  var h=Check(r);
  if(r.mode=="close"){
   if(!PostMessage(h,0x10,IntPtr.Zero,IntPtr.Zero))throw new Exception("Windows blocked the close request.");
   for(int i=0;i<20;i++){Thread.Sleep(75);if(!IsWindow(h)||!IsWindowVisible(h))return new {closed=true};}
   return new{closed=false};
  }
  int mode=r.mode=="minimize"?6:r.mode=="maximize"?3:r.mode=="restore"?9:r.mode=="focus"?(IsIconic(h)?9:5):0;
  if(mode==0)throw new Exception("Unknown window command.");
  ShowWindowAsync(h,mode);
  if(mode!=6)SetForegroundWindow(h);
  return new{requested=true};
 }
 static AutomationElement Find(AutomationElement root,ControlType type,Func<AutomationElement,bool> match){
  var predicate=new PropertyCondition(AutomationElement.ControlTypeProperty,type);
  foreach(AutomationElement el in root.FindAll(TreeScope.Descendants,predicate)){
   try{if(el.Current.IsEnabled&&!el.Current.IsOffscreen&&match(el))return el;}catch(ElementNotAvailableException){}
  }
  return null;
 }
 static bool Invoke(AutomationElement e){
  object action;
  if(e==null||!e.TryGetCurrentPattern(InvokePattern.Pattern,out action))return false;
  ((InvokePattern)action).Invoke();return true;
 }
 static string ReadValue(AutomationElement e){
  object v;
  if(e.TryGetCurrentPattern(ValuePattern.Pattern,out v))return ((ValuePattern)v).Current.Value;
  return "";
 }
 static object Player(Request r){
  var h=Check(r);
  var item=Inspect(h);
  if(item==null||!Regex.IsMatch(item.title,@"(?i)\byoutube\b")||
     !new[]{"chrome","msedge","youtube","applicationframehost","brave","youtube music"}.Contains(item.process))
    throw new Exception("Cannot verify the YouTube app.");
  if(IsIconic(h)){ShowWindowAsync(h,9);Thread.Sleep(250);}
  var root=AutomationElement.FromHandle(h);
  if(Find(root,ControlType.Edit,e=>Regex.IsMatch(e.Current.Name,@"(?i)address (and|or) search bar|address bar"))!=null)
    throw new Exception("This appears to be a browser tab. Use the installed YouTube app.");
  if(r.mode=="search"){
   if(String.IsNullOrWhiteSpace(r.query)||r.query.Length>180)throw new Exception("Say a short track name.");
   AutomationElement box=null;
   for(int i=0;i<10&&box==null;i++){
    box=Find(root,ControlType.Edit,e=>Regex.IsMatch(e.Current.Name,@"(?i)search|खोज"));
    if(box==null)Thread.Sleep(300);
   }
   object pattern;
   if(box==null||!box.TryGetCurrentPattern(ValuePattern.Pattern,out pattern))throw new Exception("YouTube app search is not accessible. Search manually.");
   ((ValuePattern)pattern).SetValue(r.query);
   if(ReadValue(box)!=r.query)throw new Exception("Search changed. Try typing it.");
   var submit=Find(root,ControlType.Button,e=>Regex.IsMatch(e.Current.Name,@"(?i)^(search|खोजें|खोज)$"));
   if(submit!=null&&Invoke(submit)){}
   else {
    SetForegroundWindow(h);box.SetFocus();Thread.Sleep(150);
    if(GetForegroundWindow()!=h||!box.Current.HasKeyboardFocus)throw new Exception("Focus changed. Please press Enter in YouTube.");
    Tap(13);
   }
   Thread.Sleep(1100);
   for(int i=0;i<10;i++){
    Check(r);
    var doc=Find(root,ControlType.Document,e=>ReadValue(e).IndexOf("youtube.com/results?",StringComparison.OrdinalIgnoreCase)>=0);
    if(doc!=null){
     var link=Find(doc,ControlType.Hyperlink,e=>ReadValue(e).StartsWith("https://www.youtube.com/watch?v=",StringComparison.OrdinalIgnoreCase));
     if(link!=null&&Invoke(link))return new{stage="selected"};
    }
    Thread.Sleep(350);
   }
   return new{stage="results"};
  }
  string re=r.mode=="pause"?@"(?i)^(pause|रोकें)(\s|$)":r.mode=="play"?@"(?i)^(play|चलाएं|चलाएँ)(\s*\(k\)|$)":r.mode=="next"?@"(?i)^next(\s|$)":r.mode=="previous"?@"(?i)^previous(\s|$)":null;
  if(re==null)throw new Exception("Unsupported player control.");
  if(!Invoke(Find(root,ControlType.Button,e=>Regex.IsMatch(e.Current.Name,re))))throw new Exception("YouTube did not expose that player button.");
  return new{stage="invoked"};
 }
 static object Dispatch(Request r){
  switch(r.action){
   case "volume":return Volume(r);
   case "windows":return Windows();
   case "window":return Window(r);
   case "player":return Player(r);
   case "media":
    if(r.mode=="next")Tap(176);else if(r.mode=="previous")Tap(177);else if(r.mode=="toggle")Tap(179);else throw new Exception("Unknown media control.");
    return new{requested=true};
   default:throw new Exception("Unknown request.");
  }
 }
 [STAThread] public static int Main(){
  Console.OutputEncoding=new UTF8Encoding(false);Console.InputEncoding=Encoding.UTF8;
  try{var input=json.Deserialize<Request>(Console.In.ReadToEnd());Console.WriteLine(json.Serialize(Dispatch(input)));return 0;}
  catch(Exception e){Console.WriteLine(json.Serialize(new{error=e.Message}));return 1;}
 }
}
