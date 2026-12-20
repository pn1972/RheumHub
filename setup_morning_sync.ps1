param(
    [string]$Time = "07:00",
    [switch]$Remove
)

$TaskName = "RheumHubDailyMorningSync"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PythonExe = (Get-Command python -ErrorAction SilentlyContinue).Source
if (-not $PythonExe) {
    Write-Host "ERROR: python not found in PATH." -ForegroundColor Red
    exit 1
}

if ($Remove) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "Removed scheduled task: $TaskName" -ForegroundColor Yellow
    exit 0
}

$SyncScript = Join-Path $ScriptDir "run_daily_sync.py"
$Action = New-ScheduledTaskAction -Execute $PythonExe -Argument "`"$SyncScript`"" -WorkingDirectory $ScriptDir
$Trigger = New-ScheduledTaskTrigger -Daily -At $Time
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries

Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Description "Fetch fresh rheumatology articles and guidelines every morning for RheumHub" -Force | Out-Null

Write-Host "Registered Windows Scheduled Task '$TaskName' to run daily at $Time" -ForegroundColor Green
Write-Host "Target script: $SyncScript"
Write-Host "To remove later, run: .\setup_morning_sync.ps1 -Remove"
