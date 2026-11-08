$exePath = "$env:LOCALAPPDATA\Programs\DotoriDIC\Dotori-ImageConverter.exe"
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $exePath
$psi.WorkingDirectory = "$env:LOCALAPPDATA\Programs\DotoriDIC"
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.CreateNoWindow = $true

$proc = [System.Diagnostics.Process]::Start($psi)
$hasFinished = $proc.WaitForExit(3000)

Write-Host "HasFinished: $hasFinished"
if ($hasFinished) {
    Write-Host "ExitCode: $($proc.ExitCode)"
    Write-Host "STDOUT: $($proc.StandardOutput.ReadToEnd())"
    Write-Host "STDERR: $($proc.StandardError.ReadToEnd())"
} else {
    Write-Host "Process is still running! PID: $($proc.Id)"
    $proc.Kill()
}

