param([int]$X,[int]$Y)
Add-Type -AssemblyName System.Windows.Forms
$p = [System.Windows.Forms.Cursor]::Position
for($i=1;$i -le 28;$i++){
 $a = (1-[math]::Cos([math]::PI*$i/28))/2
 [System.Windows.Forms.Cursor]::Position = [System.Drawing.Point]::new([int]($p.X+($X-$p.X)*$a),[int]($p.Y+($Y-$p.Y)*$a))
 Start-Sleep -Milliseconds 14
}
